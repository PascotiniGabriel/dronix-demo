import { useMemo, useState } from 'react'
import { FileText, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { Button, CabecalhoPagina, Campo, Confirmar, EstadoVazio, IconButton, Indicador, Input, Modal, Painel, Select, Selo, cx, toast } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { empresaPadraoParaNovo, useFiltroEmpresa } from '@/lib/empresas'
import { statusDocumento } from '@/lib/campo'
import { dataCurta } from '@/lib/format'
import type { DocumentoVencimento, TipoDocumento } from '@/types'

const TIPOS: { id: TipoDocumento; rotulo: string }[] = [
  { id: 'sipeagro', rotulo: 'Sipeagro' }, { id: 'anac', rotulo: 'ANAC' }, { id: 'sisant', rotulo: 'SISANT' }, { id: 'decea', rotulo: 'DECEA' },
  { id: 'seguro', rotulo: 'Seguro' }, { id: 'certificado_piloto', rotulo: 'Certificado do piloto (CAAR)' }, { id: 'ctf_ibama', rotulo: 'CTF/IBAMA' }, { id: 'outro', rotulo: 'Outro' },
]
const rotuloTipo = (t: TipoDocumento) => TIPOS.find((x) => x.id === t)?.rotulo ?? t
const paraInput = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const doInput = (v: string) => new Date(`${v}T12:00:00`).toISOString()

type Cobre = 'empresa' | 'drone' | 'piloto'
interface Form { id?: string; tipo: TipoDocumento; titulo: string; numero: string; cobre: Cobre; equipamentoId: string; pilotoId: string; validade: string }
const VAZIO: Form = { tipo: 'anac', titulo: '', numero: '', cobre: 'empresa', equipamentoId: '', pilotoId: '', validade: '' }

export default function Documentos() {
  const todos = useStore((s) => s.documentos)
  const equipamentos = useStore((s) => s.equipamentos)
  const modelos = useStore((s) => s.modelos)
  const pilotos = useStore((s) => s.pilotos)
  const salvar = useStore((s) => s.salvar)
  const remover = useStore((s) => s.remover)
  const { filtrar } = useFiltroEmpresa()
  const docs = useMemo(() => filtrar(todos), [todos, filtrar])
  const [tipo, setTipo] = useState<'todos' | TipoDocumento>('todos')
  const [situacao, setSituacao] = useState<'todas' | 'vencido' | 'atencao' | 'ok'>('todas')
  const [form, setForm] = useState<Form | null>(null)
  const [renovar, setRenovar] = useState<{ doc: DocumentoVencimento; validade: string } | null>(null)
  const [apagar, setApagar] = useState<DocumentoVencimento | null>(null)
  const [erro, setErro] = useState('')

  const nomeDrone = (id?: string) => { const e = equipamentos.find((x) => x.id === id); return e ? `${modelos.find((m) => m.id === e.modeloId)?.nome ?? 'Drone'} · ${e.serial}` : 'Drone' }
  const cobre = (d: DocumentoVencimento) => d.pilotoId ? `Piloto: ${pilotos.find((p) => p.id === d.pilotoId)?.nome ?? '-'}` : d.equipamentoId ? `Drone: ${nomeDrone(d.equipamentoId)}` : 'Empresa'

  const itens = useMemo(
    () => docs.map((d) => ({ d, s: statusDocumento(d.validade) }))
      .filter(({ d, s }) => (tipo === 'todos' || d.tipo === tipo) && (situacao === 'todas' || s.nivel === situacao))
      .sort((a, b) => a.s.dias - b.s.dias),
    [docs, tipo, situacao],
  )
  const venc = docs.filter((d) => statusDocumento(d.validade).nivel === 'vencido').length
  const vencendo = docs.filter((d) => statusDocumento(d.validade).nivel === 'atencao').length

  function abrirForm(d?: DocumentoVencimento) {
    setErro('')
    setForm(d
      ? { id: d.id, tipo: d.tipo, titulo: d.titulo, numero: d.numero, cobre: d.pilotoId ? 'piloto' : d.equipamentoId ? 'drone' : 'empresa', equipamentoId: d.equipamentoId ?? '', pilotoId: d.pilotoId ?? '', validade: paraInput(new Date(d.validade)) }
      : { ...VAZIO })
  }
  function gravar() {
    if (!form) return
    if (!form.titulo.trim() || !form.numero.trim()) return setErro('Informe o nome e o número do documento.')
    if (!form.validade) return setErro('Informe a validade.')
    if (form.cobre === 'drone' && !form.equipamentoId) return setErro('Escolha o drone coberto.')
    if (form.cobre === 'piloto' && !form.pilotoId) return setErro('Escolha o piloto coberto.')
    const antigo = todos.find((x) => x.id === form.id)
    salvar('documentos', {
      id: form.id ?? novoId('doc'), empresaId: antigo?.empresaId ?? empresaPadraoParaNovo(), tipo: form.tipo, titulo: form.titulo.trim(), numero: form.numero.trim(),
      equipamentoId: form.cobre === 'drone' ? form.equipamentoId : undefined, pilotoId: form.cobre === 'piloto' ? form.pilotoId : undefined, validade: doInput(form.validade),
    })
    toast.sucesso(form.id ? 'Documento atualizado' : 'Documento adicionado')
    setForm(null)
  }
  function abrirRenovar(d: DocumentoVencimento) {
    const base = new Date(Math.max(new Date(d.validade).getTime(), Date.now()))
    base.setFullYear(base.getFullYear() + 1)
    setRenovar({ doc: d, validade: paraInput(base) })
  }
  function confirmarRenovar() {
    if (!renovar?.validade) return
    salvar('documentos', { ...renovar.doc, validade: doInput(renovar.validade) })
    toast.sucesso(`${renovar.doc.numero} renovado até ${dataCurta(doInput(renovar.validade))}`)
    setRenovar(null)
  }

  const set = (p: Partial<Form>) => setForm((f) => (f ? { ...f, ...p } : f))

  return (
    <div>
      <CabecalhoPagina
        titulo="Documentos"
        descricao="Registros, cadastros e certificados com validade"
        acoes={<Button icone={<Plus size={16} />} onClick={() => abrirForm()}>Adicionar documento</Button>}
      />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Indicador rotulo="Vencidos" valor={String(venc)} cor={venc ? 'vermelho' : undefined} />
        <Indicador rotulo="Vencem em 30 dias" valor={String(vencendo)} cor={vencendo ? 'ambar' : undefined} />
        <Indicador rotulo="Total" valor={String(docs.length)} />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Select aria-label="Filtrar por tipo" value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)} className="sm:w-60">
          <option value="todos">Todos os tipos</option>
          {TIPOS.map((t) => <option key={t.id} value={t.id}>{t.rotulo}</option>)}
        </Select>
        <Select aria-label="Filtrar por situação" value={situacao} onChange={(e) => setSituacao(e.target.value as typeof situacao)} className="sm:w-48">
          <option value="todas">Todas as situações</option>
          <option value="vencido">Vencidos</option>
          <option value="atencao">Vencendo</option>
          <option value="ok">Em dia</option>
        </Select>
      </div>
      <Painel semPadding>
        {itens.length === 0 ? <EstadoVazio icone={<FileText size={32} />} titulo="Nenhum documento" texto="Ajuste os filtros ou adicione um documento." /> : (
          <ul className="divide-y divide-linha">
            {itens.map(({ d, s }) => (
              <li key={d.id} className="flex flex-col gap-2 px-4 py-3 md:flex-row md:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    <Selo>{rotuloTipo(d.tipo)}</Selo><span className="min-w-0">{d.titulo}</span>
                  </p>
                  <p className="text-sm text-mata-suave">{d.numero} · {cobre(d)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm tabular-nums text-mata-suave">até {dataCurta(d.validade)}</span>
                  <Selo cor={s.nivel === 'ok' ? 'verde' : s.nivel === 'atencao' ? 'ambar' : 'vermelho'} className={cx(s.nivel === 'ok' && 'min-w-12 justify-center')}>{s.nivel === 'ok' ? 'Em dia' : s.rotulo[0].toUpperCase() + s.rotulo.slice(1)}</Selo>
                  <Button tamanho="sm" variante="secundario" icone={<RefreshCw size={16} />} onClick={() => abrirRenovar(d)}>Renovar</Button>
                  <IconButton aria-label="Editar documento" icone={<Pencil size={16} />} onClick={() => abrirForm(d)} />
                  <IconButton aria-label="Remover documento" icone={<Trash2 size={16} />} onClick={() => setApagar(d)} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Painel>

      <Modal
        aberto={!!form} aoFechar={() => setForm(null)} titulo={form?.id ? 'Editar documento' : 'Adicionar documento'}
        rodape={<><Button variante="secundario" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={gravar}>Salvar</Button></>}
      >
        {form && (
          <div className="flex flex-col gap-4">
            <Campo rotulo="Tipo"><Select value={form.tipo} onChange={(e) => set({ tipo: e.target.value as TipoDocumento })}>{TIPOS.map((t) => <option key={t.id} value={t.id}>{t.rotulo}</option>)}</Select></Campo>
            <Campo rotulo="Nome do documento" obrigatorio><Input value={form.titulo} onChange={(e) => set({ titulo: e.target.value })} /></Campo>
            <Campo rotulo="Número" obrigatorio><Input value={form.numero} onChange={(e) => set({ numero: e.target.value })} /></Campo>
            <Campo rotulo="Quem o documento cobre">
              <Select value={form.cobre} onChange={(e) => set({ cobre: e.target.value as Cobre })}>
                <option value="empresa">Empresa</option><option value="drone">Um drone</option><option value="piloto">Um piloto</option>
              </Select>
            </Campo>
            {form.cobre === 'drone' && (
              <Campo rotulo="Drone"><Select value={form.equipamentoId} onChange={(e) => set({ equipamentoId: e.target.value })}>
                <option value="">Escolha o drone</option>{equipamentos.map((e) => <option key={e.id} value={e.id}>{nomeDrone(e.id)}</option>)}
              </Select></Campo>
            )}
            {form.cobre === 'piloto' && (
              <Campo rotulo="Piloto"><Select value={form.pilotoId} onChange={(e) => set({ pilotoId: e.target.value })}>
                <option value="">Escolha o piloto</option>{pilotos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select></Campo>
            )}
            <Campo rotulo="Validade" obrigatorio><Input type="date" value={form.validade} onChange={(e) => set({ validade: e.target.value })} /></Campo>
            {erro && <p role="alert" className="text-sm text-barro-texto">{erro}</p>}
          </div>
        )}
      </Modal>

      <Modal
        aberto={!!renovar} aoFechar={() => setRenovar(null)} titulo="Renovar documento" largura="sm"
        rodape={<><Button variante="secundario" onClick={() => setRenovar(null)}>Cancelar</Button><Button onClick={confirmarRenovar}>Renovar</Button></>}
      >
        {renovar && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-mata-suave">{renovar.doc.titulo} ({renovar.doc.numero}). A sugestão é um ano a partir da validade atual.</p>
            <Campo rotulo="Nova validade"><Input type="date" value={renovar.validade} onChange={(e) => setRenovar({ ...renovar, validade: e.target.value })} /></Campo>
          </div>
        )}
      </Modal>

      <Confirmar
        aberto={!!apagar} titulo="Remover documento" perigo rotuloConfirmar="Remover"
        texto={apagar && `Remover ${apagar.numero}? Essa ação não pode ser desfeita.`}
        aoCancelar={() => setApagar(null)}
        aoConfirmar={() => { if (apagar) remover('documentos', apagar.id); toast.sucesso('Documento removido'); setApagar(null) }}
      />
    </div>
  )
}
