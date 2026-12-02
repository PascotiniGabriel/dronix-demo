import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, Plus, ChevronRight } from 'lucide-react'
import { Button, CabecalhoPagina, CampoBusca, Campo, EstadoVazio, Modal, Painel, Select, Textarea, toast } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { empresaPadraoParaNovo, useFiltroEmpresa } from '@/lib/empresas'
import { statusDocumento } from '@/lib/campo'
import { dataCurta, normalizar } from '@/lib/format'
import type { CasoGarantia, FotoOS } from '@/types'
import { CHECKLIST_PADRAO, SeletorFotos, SeloEtapa, TextoGarantia, encerrado } from './comum'

export default function Garantia() {
  const navigate = useNavigate()
  const equipamentos = useStore((s) => s.equipamentos)
  const todosCasos = useStore((s) => s.garantias)
  const clientes = useStore((s) => s.clientes)
  const modelos = useStore((s) => s.modelos)
  const ordens = useStore((s) => s.ordens)
  const salvar = useStore((s) => s.salvar)
  const { filtrar } = useFiltroEmpresa()
  const casos = useMemo(() => filtrar(todosCasos), [todosCasos, filtrar])
  const [busca, setBusca] = useState('')
  const [novo, setNovo] = useState(false)
  const [eqId, setEqId] = useState('')
  const [defeito, setDefeito] = useState('')
  const [fotos, setFotos] = useState<FotoOS[]>([])
  const [erro, setErro] = useState('')

  const cliente = (id: string) => clientes.find((c) => c.id === id)?.nome ?? 'Cliente'
  const modelo = (id: string) => modelos.find((m) => m.id === id)?.nome ?? 'Drone'

  const linhas = useMemo(() => {
    const q = normalizar(busca)
    const ids = new Set(casos.map((c) => c.equipamentoId))
    const nomeC = (id: string) => clientes.find((c) => c.id === id)?.nome ?? ''
    const nomeM = (id: string) => modelos.find((m) => m.id === id)?.nome ?? ''
    const aberto = (cs: CasoGarantia[]) => Number(cs.some((c) => !encerrado(c.status)))
    return equipamentos
      .filter((e) => e.garantiaAte || ids.has(e.id))
      .filter((e) => !q || normalizar(`${e.serial} ${e.apelido ?? ''} ${nomeC(e.clienteId)} ${nomeM(e.modeloId)}`).includes(q))
      .map((e) => ({ e, cs: casos.filter((c) => c.equipamentoId === e.id), dias: e.garantiaAte ? statusDocumento(e.garantiaAte).dias : -9999 }))
      .sort((a, b) => aberto(b.cs) - aberto(a.cs) || a.dias - b.dias)
  }, [equipamentos, casos, busca, clientes, modelos])

  const abertos = casos.filter((c) => !encerrado(c.status)).length
  const eq = equipamentos.find((e) => e.id === eqId)
  const fotosOS = useMemo(() => ordens.filter((o) => o.equipamentoId === eqId).flatMap((o) => o.fotos), [ordens, eqId])
  const vencida = !!eq?.garantiaAte && statusDocumento(eq.garantiaAte).dias < 0
  const opcoes = equipamentos.filter((e) => e.garantiaAte)

  function abrir() {
    if (!eq) return setErro('Escolha o equipamento.')
    if (!defeito.trim()) return setErro('Descreva o defeito.')
    const hoje = new Date().toISOString()
    const numero = Math.max(0, ...todosCasos.map((c) => c.numero)) + 1
    const caso: CasoGarantia = {
      id: novoId('gar'), numero, equipamentoId: eq.id, clienteId: eq.clienteId, abertoEm: hoje, defeito: defeito.trim(), status: 'aberto',
      osId: ordens.filter((o) => o.equipamentoId === eq.id).sort((a, b) => b.abertura.localeCompare(a.abertura))[0]?.id,
      checklist: CHECKLIST_PADRAO.map((texto) => ({ texto, feito: false })),
      fotos: fotos.map((f) => ({ id: novoId('gf'), url: f.url, legenda: f.legenda })),
      linha: [{ etapa: 'aberto', data: hoje, texto: 'Caso de garantia aberto.' }],
      empresaId: empresaPadraoParaNovo(),
    }
    salvar('garantias', caso)
    toast.sucesso(`Caso de garantia ${numero} aberto`)
    navigate(`/garantia/${caso.id}`)
  }
  function fechar() { setNovo(false); setEqId(''); setDefeito(''); setFotos([]); setErro('') }

  return (
    <div>
      <CabecalhoPagina
        titulo="Garantia"
        descricao={`${abertos} ${abertos === 1 ? 'caso aberto' : 'casos abertos'} com fabricantes`}
        acoes={<Button icone={<Plus size={16} />} onClick={() => setNovo(true)}>Abrir caso de garantia</Button>}
      />
      <CampoBusca valor={busca} aoMudar={setBusca} placeholder="Buscar por serial, cliente ou modelo" className="mb-4 max-w-md" />
      <Painel semPadding>
        {linhas.length === 0 ? <EstadoVazio icone={<ShieldCheck size={32} />} titulo="Nenhum equipamento encontrado" texto="Tente outra busca." /> : (
          <ul className="divide-y divide-linha">
            {linhas.map(({ e, cs }) => (
              <li key={e.id} className="flex flex-col gap-2 px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium">{modelo(e.modeloId)} <span className="font-mono text-sm text-mata-suave">{e.serial}</span></p>
                    <p className="text-sm text-mata-suave">{cliente(e.clienteId)}</p>
                  </div>
                  <TextoGarantia eq={e} />
                </div>
                {cs.length > 0 && (
                  <ul className="flex flex-col gap-1">
                    {cs.map((c) => (
                      <li key={c.id}>
                        <Link to={`/garantia/${c.id}`} className="flex min-h-10 items-center gap-2 rounded-campo bg-nevoa px-3 py-2 text-sm hover:bg-mata/[0.07]">
                          <span className="font-medium">Caso {c.numero}</span>
                          <span className="min-w-0 flex-1 truncate text-mata-suave">{c.defeito}</span>
                          <span className="hidden text-xs text-mata-suave sm:inline">{dataCurta(c.abertoEm)}</span>
                          <SeloEtapa status={c.status} />
                          <ChevronRight size={16} className="shrink-0 text-mata-suave" aria-hidden />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </Painel>

      <Modal
        aberto={novo} aoFechar={fechar} titulo="Abrir caso de garantia" largura="lg"
        rodape={<><Button variante="secundario" onClick={fechar}>Cancelar</Button><Button onClick={abrir}>Abrir caso</Button></>}
      >
        <div className="flex flex-col gap-4">
          <Campo rotulo="Equipamento" obrigatorio>
            <Select value={eqId} onChange={(ev) => { setEqId(ev.target.value); setFotos([]); setErro('') }}>
              <option value="">Escolha o equipamento</option>
              {opcoes.map((e) => <option key={e.id} value={e.id}>{modelo(e.modeloId)} · {e.serial} · {cliente(e.clienteId)}</option>)}
            </Select>
          </Campo>
          {eq && <div><TextoGarantia eq={eq} /></div>}
          {vencida && <p className="rounded-campo bg-ambar-claro px-3 py-2 text-sm text-ambar-texto">A garantia deste drone venceu. O fabricante pode negar o caso.</p>}
          <Campo rotulo="Defeito" obrigatorio><Textarea value={defeito} onChange={(ev) => setDefeito(ev.target.value)} placeholder="Descreva o que acontece" /></Campo>
          <div>
            <p className="mb-1.5 text-sm font-medium">Checklist inicial</p>
            <ul className="list-disc pl-5 text-sm text-mata-suave">{CHECKLIST_PADRAO.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          {eq && (
            <div>
              <p className="mb-1.5 text-sm font-medium">Fotos das ordens de serviço deste drone</p>
              <SeletorFotos fotosOS={fotosOS} marcadas={fotos.map((f) => f.id)} aoAlternar={(f) => setFotos((l) => (l.some((x) => x.id === f.id) ? l.filter((x) => x.id !== f.id) : [...l, f]))} />
            </div>
          )}
          {erro && <p role="alert" className="text-sm text-barro-texto">{erro}</p>}
        </div>
      </Modal>
    </div>
  )
}
