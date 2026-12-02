import { useMemo, useState } from 'react'
import { Button, Campo, Gaveta, Input, Select } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { empresaPadraoParaNovo } from '@/lib/empresas'
import type { Aplicacao } from '@/types'
import { CHECKLIST_PADRAO, nomeDrone, paraInputData, POLIGONO_PADRAO, proximoNumeroAplicacao } from './comum'

const num = (t: string) => Number(t.replace(',', '.'))

function inicial() {
  const amanha = new Date(Date.now() + 86_400_000)
  amanha.setHours(8, 0, 0, 0)
  return {
    clienteId: '', fazenda: '', municipio: '', uf: '', talhao: '', area: '', cultura: '', produto: '', registro: '',
    dose: '', vazao: '10', equipamentoId: '', pilotoId: '', inicio: paraInputData(amanha),
    recNumero: '', responsavel: '', crea: '',
  }
}

export function FormOperacao({ aberta, aoFechar, aoCriar }: { aberta: boolean; aoFechar: () => void; aoCriar: (id: string) => void }) {
  const clientes = useStore((s) => s.clientes)
  const equipamentos = useStore((s) => s.equipamentos)
  const modelos = useStore((s) => s.modelos)
  const pilotos = useStore((s) => s.pilotos)
  const aplicacoes = useStore((s) => s.aplicacoes)
  const salvar = useStore((s) => s.salvar)

  const [f, setF] = useState(inicial)
  const [tentou, setTentou] = useState(false)
  const set = (k: keyof ReturnType<typeof inicial>, v: string) => setF((x) => ({ ...x, [k]: v }))

  const volume = useMemo(() => {
    const v = Math.round(num(f.area) * num(f.dose) * 100) / 100
    return Number.isFinite(v) ? v : 0
  }, [f.area, f.dose])
  const erros = {
    clienteId: !f.clienteId, talhao: !f.talhao.trim(), area: !(num(f.area) > 0), produto: !f.produto.trim(),
    dose: !(num(f.dose) > 0), equipamentoId: !f.equipamentoId, pilotoId: !f.pilotoId, inicio: !f.inicio,
  }
  const invalido = Object.values(erros).some(Boolean)
  const msg = (k: keyof typeof erros) => (tentou && erros[k] ? 'Preencha este campo' : undefined)

  function escolherCliente(id: string) {
    const c = clientes.find((x) => x.id === id)
    setF((x) => ({ ...x, clienteId: id, fazenda: x.fazenda || (c?.nome ?? ''), municipio: x.municipio || (c?.cidade ?? ''), uf: x.uf || (c?.uf ?? '') }))
  }

  function criar() {
    setTentou(true)
    if (invalido) return
    const numero = proximoNumeroAplicacao(aplicacoes)
    const id = novoId('apl')
    const a: Aplicacao = {
      id, numero, empresaId: empresaPadraoParaNovo(), clienteId: f.clienteId, fazenda: f.fazenda, municipio: f.municipio, uf: f.uf.toUpperCase(),
      talhao: f.talhao, areaHa: num(f.area), cultura: f.cultura, produto: f.produto, classe: '', registroMapa: f.registro,
      doseLHa: num(f.dose), vazaoLHa: num(f.vazao) || 10, volumeL: volume,
      equipamentoId: f.equipamentoId, pilotoId: f.pilotoId, inicio: new Date(f.inicio).toISOString(), status: 'agendada',
      clima: { tempC: 26, umidadePct: 65, ventoKmh: 6 },
      poligono: POLIGONO_PADRAO.map(([x, y]) => [x, y] as [number, number]),
      receituario: { numero: f.recNumero || `REC-${new Date().getFullYear()}-${String(numero).padStart(4, '0')}`, responsavel: f.responsavel, crea: f.crea },
      checklistPreVoo: CHECKLIST_PADRAO.map((texto) => ({ texto, feito: false })),
      origem: 'manual',
    }
    salvar('aplicacoes', a)
    setF(inicial()); setTentou(false)
    aoCriar(id)
  }

  return (
    <Gaveta aberta={aberta} aoFechar={aoFechar} titulo="Nova operação" largura="lg"
      rodape={<><Button variante="secundario" onClick={aoFechar}>Cancelar</Button><Button onClick={criar}>Criar operação</Button></>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="Cliente" obrigatorio erro={msg('clienteId')} className="sm:col-span-2">
          <Select value={f.clienteId} onChange={(e) => escolherCliente(e.target.value)}>
            <option value="">Selecione</option>
            {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </Select>
        </Campo>
        <Campo rotulo="Fazenda"><Input value={f.fazenda} onChange={(e) => set('fazenda', e.target.value)} /></Campo>
        <Campo rotulo="Talhão" obrigatorio erro={msg('talhao')}><Input value={f.talhao} onChange={(e) => set('talhao', e.target.value)} /></Campo>
        <Campo rotulo="Município"><Input value={f.municipio} onChange={(e) => set('municipio', e.target.value)} /></Campo>
        <Campo rotulo="UF"><Input maxLength={2} value={f.uf} onChange={(e) => set('uf', e.target.value)} /></Campo>
        <Campo rotulo="Área (ha)" obrigatorio erro={msg('area')}><Input inputMode="decimal" value={f.area} onChange={(e) => set('area', e.target.value)} /></Campo>
        <Campo rotulo="Cultura"><Input value={f.cultura} onChange={(e) => set('cultura', e.target.value)} /></Campo>
        <Campo rotulo="Produto" obrigatorio erro={msg('produto')}><Input value={f.produto} onChange={(e) => set('produto', e.target.value)} /></Campo>
        <Campo rotulo="Registro MAPA"><Input value={f.registro} onChange={(e) => set('registro', e.target.value)} /></Campo>
        <Campo rotulo="Dose (L/ha)" obrigatorio erro={msg('dose')}><Input inputMode="decimal" value={f.dose} onChange={(e) => set('dose', e.target.value)} /></Campo>
        <Campo rotulo="Vazão de calda (L/ha)"><Input inputMode="decimal" value={f.vazao} onChange={(e) => set('vazao', e.target.value)} /></Campo>
        <p className="num rounded-campo bg-nevoa px-3 py-2 text-sm sm:col-span-2">
          Volume de produto: <strong>{volume.toLocaleString('pt-BR')} L</strong>
        </p>
        <Campo rotulo="Drone" obrigatorio erro={msg('equipamentoId')}>
          <Select value={f.equipamentoId} onChange={(e) => set('equipamentoId', e.target.value)}>
            <option value="">Selecione</option>
            {equipamentos.map((e) => <option key={e.id} value={e.id}>{nomeDrone(e, modelos)}</option>)}
          </Select>
        </Campo>
        <Campo rotulo="Piloto" obrigatorio erro={msg('pilotoId')}>
          <Select value={f.pilotoId} onChange={(e) => set('pilotoId', e.target.value)}>
            <option value="">Selecione</option>
            {pilotos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </Select>
        </Campo>
        <Campo rotulo="Data e hora" obrigatorio erro={msg('inicio')} className="sm:col-span-2">
          <Input type="datetime-local" value={f.inicio} onChange={(e) => set('inicio', e.target.value)} />
        </Campo>
        <Campo rotulo="Receituário nº"><Input value={f.recNumero} onChange={(e) => set('recNumero', e.target.value)} /></Campo>
        <Campo rotulo="Responsável técnico"><Input value={f.responsavel} onChange={(e) => set('responsavel', e.target.value)} /></Campo>
        <Campo rotulo="CREA" className="sm:col-span-2"><Input value={f.crea} onChange={(e) => set('crea', e.target.value)} /></Campo>
      </div>
    </Gaveta>
  )
}
