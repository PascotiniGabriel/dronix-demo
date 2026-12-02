import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Pause, Play, Plus, Wrench } from 'lucide-react'
import { Button, CabecalhoPagina, Campo, EstadoVazio, Indicador, Input, Modal, Painel, Select, Selo, toast } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { empresaPadraoParaNovo } from '@/lib/empresas'
import { preventivasDevidas, proximaRevisao } from '@/lib/campo'
import { planoDoCliente, situacaoSuporte } from '@/lib/suporte'
import { brl, dataCurta } from '@/lib/format'
import type { OrdemServico, PlanoPreventivo } from '@/types'

type Situacao = 'ok' | 'atencao' | 'devida' | 'pausado'
const SELO: Record<Situacao, { cor: 'verde' | 'ambar' | 'vermelho' | 'neutro'; rotulo: string }> = {
  ok: { cor: 'verde', rotulo: 'Em dia' }, atencao: { cor: 'ambar', rotulo: 'Revisão próxima' }, devida: { cor: 'vermelho', rotulo: 'Revisão devida' }, pausado: { cor: 'neutro', rotulo: 'Pausado' },
}
const regra = (p: PlanoPreventivo) => [p.cadaHoras ? `a cada ${p.cadaHoras} h de voo` : '', p.cadaMeses ? `a cada ${p.cadaMeses} meses` : ''].filter(Boolean).join(' ou ')
const paraInput = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function Preventiva() {
  const planos = useStore((s) => s.planosPreventivos)
  const equipamentos = useStore((s) => s.equipamentos)
  const clientes = useStore((s) => s.clientes)
  const modelos = useStore((s) => s.modelos)
  const usuarios = useStore((s) => s.usuarios)
  const empresa = useStore((s) => s.empresa)
  const salvar = useStore((s) => s.salvar)
  const proximoNumero = useStore((s) => s.proximoNumero)
  const [novo, setNovo] = useState(false)
  const [f, setF] = useState({ clienteId: '', equipamentoId: '', horas: '100', meses: '6', valor: '1800', ultima: paraInput(new Date()) })
  const [erro, setErro] = useState('')

  const devidas = useMemo(() => preventivasDevidas(planos, equipamentos), [planos, equipamentos])
  const idsDevidas = useMemo(() => new Set(devidas.map((d) => d.plano.id)), [devidas])
  const eqDe = (id: string) => equipamentos.find((e) => e.id === id)
  const nomeDrone = (id: string) => { const e = eqDe(id); return e ? `${modelos.find((m) => m.id === e.modeloId)?.nome ?? 'Drone'} · ${e.serial}` : 'Drone' }
  const nomeCli = (id: string) => clientes.find((c) => c.id === id)?.nome ?? 'Cliente'

  function situacao(p: PlanoPreventivo): Situacao {
    if (!p.ativo) return 'pausado'
    if (idsDevidas.has(p.id)) return 'devida'
    const pr = proximaRevisao(p), e = eqDe(p.equipamentoId)
    const porHoras = pr.horas !== undefined && e && pr.horas - e.horasVoo <= 20
    const porData = pr.data && new Date(pr.data).getTime() - Date.now() <= 30 * 86_400_000
    return porHoras || porData ? 'atencao' : 'ok'
  }

  const lista = useMemo(
    () => [...planos].sort((a, b) => ['devida', 'atencao', 'ok', 'pausado'].indexOf(situacao(a)) - ['devida', 'atencao', 'ok', 'pausado'].indexOf(situacao(b))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [planos, idsDevidas, equipamentos],
  )

  const ativos = planos.filter((p) => p.ativo)
  // Estimativa: por prazo em meses, 12/meses revisões por ano; só por horas, 2 por ano.
  const receitaAno = ativos.reduce((s, p) => s + p.valorRevisao * (p.cadaMeses ? 12 / p.cadaMeses : 2), 0)
  const receitaDevida = devidas.reduce((s, d) => s + d.plano.valorRevisao, 0)

  function gerarOS(p: PlanoPreventivo): string {
    const e = eqDe(p.equipamentoId)
    const numero = proximoNumero('os')
    const agora = new Date()
    const os: OrdemServico = {
      id: `os-${numero}`, numero, clienteId: p.clienteId, equipamentoId: p.equipamentoId, status: 'recebido',
      abertura: agora.toISOString(), previsao: new Date(agora.getTime() + 7 * 86_400_000).toISOString(),
      tecnico: usuarios.find((u) => u.papel === 'Técnico')?.nome ?? '',
      relatoCliente: `Revisão preventiva programada (${regra(p)}).`, diagnostico: '',
      itens: [{ id: novoId('it'), tipo: 'servico', descricao: 'Revisão preventiva', quantidade: 1, valorUnit: p.valorRevisao }],
      fotos: [], historico: [{ data: agora.toISOString(), texto: 'OS gerada pelo plano de manutenção preventiva' }],
      atendimento: 'oficina', empresaId: empresaPadraoParaNovo(),
    }
    salvar('ordens', os)
    salvar('planosPreventivos', { ...p, ultimaRevisaoEm: agora.toISOString(), ultimaRevisaoHoras: e?.horasVoo ?? p.ultimaRevisaoHoras, osGeradas: [...p.osGeradas, os.id] })
    return String(numero)
  }
  const gerarUma = (p: PlanoPreventivo) => toast.sucesso(`OS ${gerarOS(p)} gerada para ${nomeCli(p.clienteId)} (simulado)`)
  function gerarDevidas() {
    const nums = devidas.map((d) => gerarOS(d.plano))
    toast.sucesso(`${nums.length} ${nums.length === 1 ? 'OS gerada' : 'OS geradas'}: ${nums.join(', ')} (simulado)`)
  }

  const eqsCliente = equipamentos.filter((e) => e.clienteId === f.clienteId)
  function criar() {
    const horas = Number(f.horas) || undefined, meses = Number(f.meses) || undefined
    const e = eqDe(f.equipamentoId)
    if (!f.clienteId || !e) return setErro('Escolha o cliente e o drone.')
    if (!horas && !meses) return setErro('Informe a regra em horas de voo, em meses ou nos dois.')
    salvar('planosPreventivos', {
      id: novoId('pp'), clienteId: f.clienteId, equipamentoId: e.id, cadaHoras: horas, cadaMeses: meses,
      ultimaRevisaoEm: new Date(`${f.ultima}T12:00:00`).toISOString(), ultimaRevisaoHoras: e.horasVoo, valorRevisao: Number(f.valor) || 0, ativo: true, osGeradas: [],
    })
    toast.sucesso('Plano criado')
    setNovo(false); setErro('')
  }

  return (
    <div>
      <CabecalhoPagina
        titulo="Manutenção preventiva"
        descricao="Contratos de revisão por horas de voo ou por prazo"
        acoes={<>
          <Button variante="secundario" icone={<Wrench size={16} />} disabled={!devidas.length} onClick={gerarDevidas}>Gerar OS das revisões devidas</Button>
          <Button icone={<Plus size={16} />} onClick={() => setNovo(true)}>Novo plano</Button>
        </>}
      />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Planos ativos" valor={String(ativos.length)} />
        <Indicador rotulo="Revisões devidas" valor={String(devidas.length)} />
        <Indicador rotulo="A faturar agora" valor={brl(receitaDevida)} />
        <Indicador rotulo="Receita recorrente em 12 meses (estimada)" valor={brl(receitaAno)} />
      </div>
      <Painel semPadding>
        {lista.length === 0 ? <EstadoVazio icone={<CalendarClock size={32} />} titulo="Nenhum plano" texto="Crie um plano para acompanhar as revisões de um drone." /> : (
          <ul className="divide-y divide-linha">
            {lista.map((p) => {
              const s = SELO[situacao(p)], pr = proximaRevisao(p), cli = clientes.find((c) => c.id === p.clienteId)
              const plano = planoDoCliente(cli, empresa), sit = situacaoSuporte(cli)
              return (
                <li key={p.id} className="flex flex-col gap-3 px-4 py-3 md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium">
                      <Link to={`/clientes/${p.clienteId}`} className="text-ceu-texto hover:underline">{nomeCli(p.clienteId)}</Link>
                      <Selo cor={s.cor}>{s.rotulo}</Selo>
                      {sit === 'ativo' && plano ? <Selo cor="azul">Plano de suporte {plano.nome}</Selo> : <Selo cor="ambar">Sem plano de suporte</Selo>}
                    </p>
                    <p className="text-sm text-mata-suave">{nomeDrone(p.equipamentoId)} · {eqDe(p.equipamentoId)?.horasVoo ?? 0} h de voo</p>
                    <p className="text-sm text-mata-suave">Regra: {regra(p)} · {brl(p.valorRevisao)} por revisão</p>
                    <p className="text-sm tabular-nums text-mata-suave">
                      Última revisão: {dataCurta(p.ultimaRevisaoEm)} aos {p.ultimaRevisaoHoras} h · Próxima: {[pr.horas !== undefined && `${pr.horas} h`, pr.data && dataCurta(pr.data)].filter(Boolean).join(' ou ')}
                    </p>
                    {p.osGeradas.length > 0 && (
                      <p className="text-sm text-mata-suave">OS geradas: {p.osGeradas.map((id, i) => <span key={id}>{i > 0 && ', '}<Link to={`/os/${id}`} className="text-ceu-texto hover:underline">{id.replace('os-', 'OS ')}</Link></span>)}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button tamanho="sm" variante="secundario" disabled={!p.ativo} icone={<Wrench size={16} />} onClick={() => gerarUma(p)}>Gerar OS agora</Button>
                    <Button
                      tamanho="sm" variante="fantasma" icone={p.ativo ? <Pause size={16} /> : <Play size={16} />}
                      onClick={() => salvar('planosPreventivos', { ...p, ativo: !p.ativo })}
                    >{p.ativo ? 'Pausar' : 'Ativar'}</Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Painel>

      <Modal
        aberto={novo} aoFechar={() => { setNovo(false); setErro('') }} titulo="Novo plano preventivo"
        rodape={<><Button variante="secundario" onClick={() => { setNovo(false); setErro('') }}>Cancelar</Button><Button onClick={criar}>Criar plano</Button></>}
      >
        <div className="flex flex-col gap-4">
          <Campo rotulo="Cliente" obrigatorio>
            <Select value={f.clienteId} onChange={(e) => setF({ ...f, clienteId: e.target.value, equipamentoId: '' })}>
              <option value="">Escolha o cliente</option>
              {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </Select>
          </Campo>
          <Campo rotulo="Drone" obrigatorio>
            <Select value={f.equipamentoId} disabled={!f.clienteId} onChange={(e) => setF({ ...f, equipamentoId: e.target.value })}>
              <option value="">{f.clienteId && !eqsCliente.length ? 'Cliente sem drones' : 'Escolha o drone'}</option>
              {eqsCliente.map((e) => <option key={e.id} value={e.id}>{nomeDrone(e.id)}</option>)}
            </Select>
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="A cada quantas horas de voo"><Input type="number" min={0} inputMode="numeric" value={f.horas} onChange={(e) => setF({ ...f, horas: e.target.value })} /></Campo>
            <Campo rotulo="A cada quantos meses"><Input type="number" min={0} inputMode="numeric" value={f.meses} onChange={(e) => setF({ ...f, meses: e.target.value })} /></Campo>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Campo rotulo="Valor da revisão (R$)"><Input type="number" min={0} inputMode="decimal" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value })} /></Campo>
            <Campo rotulo="Última revisão"><Input type="date" value={f.ultima} onChange={(e) => setF({ ...f, ultima: e.target.value })} /></Campo>
          </div>
          {erro && <p role="alert" className="text-sm text-barro-texto">{erro}</p>}
        </div>
      </Modal>
    </div>
  )
}
