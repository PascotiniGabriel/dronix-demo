import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CalendarDays, ChevronLeft, ChevronRight, CloudSun, Play, CheckCircle2 } from 'lucide-react'
import { useStore } from '@/store'
import { useFiltroEmpresa } from '@/lib/empresas'
import { nomeModeloCompleto } from '@/store/marcas'
import { alertasClima, conflitosAplicacoes } from '@/lib/campo'
import { Abas, Button, CabecalhoPagina, EstadoVazio, Painel, Select, Selo, cx } from '@/components/ui'
import type { Aplicacao, StatusAplicacao } from '@/types'
import { chaveDia, diaLongo, horaDe, inicioSemana, nomeDia, somarDias } from '@/pages/agenda/agendaUtil'

const ROTULO: Record<StatusAplicacao, string> = { agendada: 'Agendada', em_andamento: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada' }
const COR: Record<StatusAplicacao, 'azul' | 'ambar' | 'verde' | 'neutro'> = { agendada: 'azul', em_andamento: 'ambar', concluida: 'verde', cancelada: 'neutro' }

export default function Campo() {
  const aplicacoesRaw = useStore((s) => s.aplicacoes)
  const compromissosRaw = useStore((s) => s.compromissos)
  const pilotos = useStore((s) => s.pilotos)
  const equipamentos = useStore((s) => s.equipamentos)
  const modelos = useStore((s) => s.modelos)
  const clientes = useStore((s) => s.clientes)
  const { filtrar } = useFiltroEmpresa()

  const [aba, setAba] = useState<'semana' | 'hoje'>('semana')
  const [ref, setRef] = useState(() => new Date())
  const [fPiloto, setFPiloto] = useState('todos')
  const [fDrone, setFDrone] = useState('todos')
  const [pilotoHoje, setPilotoHoje] = useState('')

  const aplicacoes = useMemo(() => filtrar(aplicacoesRaw ?? []), [aplicacoesRaw, filtrar])
  const compromissos = useMemo(() => filtrar(compromissosRaw ?? []).filter((c) => c.tipo === 'atendimento_campo' && c.status !== 'cancelado'), [compromissosRaw, filtrar])
  const conflitos = useMemo(() => conflitosAplicacoes(aplicacoes), [aplicacoes])
  const nomeDrone = (id: string) => { const e = equipamentos.find((x) => x.id === id); return e ? (e.apelido ?? nomeModeloCompleto(e.modeloId, modelos)) : id }
  const nomePiloto = (id: string) => pilotos.find((p) => p.id === id)?.nome ?? 'Sem piloto'

  const semana = useMemo(() => { const ini = inicioSemana(ref); return Array.from({ length: 7 }, (_, i) => somarDias(ini, i)) }, [ref])
  const hoje = chaveDia(new Date())
  const filtradas = useMemo(
    () => aplicacoes.filter((a) => a.status !== 'cancelada' && (fPiloto === 'todos' || a.pilotoId === fPiloto) && (fDrone === 'todos' || a.equipamentoId === fDrone)).sort((a, b) => a.inicio.localeCompare(b.inicio)),
    [aplicacoes, fPiloto, fDrone],
  )
  const mostraCompromissos = fPiloto === 'todos' && fDrone === 'todos'

  const cartaoAplicacao = (a: Aplicacao) => {
    const cf = conflitos.get(a.id)
    return (
      <Link key={a.id} to={`/operacoes/${a.id}`}
        className={cx('block min-h-10 rounded-campo border p-2 text-xs', cf ? 'border-barro bg-barro-claro' : 'border-linha bg-nevoa')}>
        <p className="num font-medium">{horaDe(a.inicio)} · {a.fazenda}</p>
        <p className="text-mata-suave">{a.talhao} · {a.produto}</p>
        <p className="text-mata-suave">{nomePiloto(a.pilotoId)} · {nomeDrone(a.equipamentoId)}</p>
        <Selo cor={COR[a.status]} className="mt-1">{ROTULO[a.status]}</Selo>
        {cf && <p className="mt-1 flex items-start gap-1 text-barro-texto"><AlertTriangle size={14} className="mt-0.5 shrink-0" />Conflito: {cf.join('; ')}</p>}
      </Link>
    )
  }
  const cartaoCompromisso = (id: string) => {
    const c = compromissos.find((x) => x.id === id)!
    return (
      <div key={id} className="rounded-campo border border-linha bg-papel p-2 text-xs">
        <p className="num font-medium">{horaDe(c.inicio)} · {c.titulo}</p>
        <p className="text-mata-suave">{clientes.find((x) => x.id === c.clienteId)?.nome ?? 'Atendimento em campo'}</p>
      </div>
    )
  }

  const conteudoDia = (d: Date) => {
    const k = chaveDia(d)
    const aps = filtradas.filter((a) => chaveDia(a.inicio) === k)
    const cs = mostraCompromissos ? compromissos.filter((c) => chaveDia(c.inicio) === k) : []
    return { aps, cs }
  }

  // Minhas operações de hoje
  const pilotoSel = pilotoHoje || pilotos[0]?.id || ''
  const doPiloto = aplicacoes.filter((a) => a.pilotoId === pilotoSel && a.status !== 'cancelada' && chaveDia(a.inicio) === hoje).sort((a, b) => a.inicio.localeCompare(b.inicio))
  const salvar = useStore((s) => s.salvar)
  const marcar = (a: Aplicacao, i: number) => salvar('aplicacoes', { ...a, checklistPreVoo: a.checklistPreVoo.map((it, j) => (j === i ? { ...it, feito: !it.feito } : it)) })
  const iniciar = (a: Aplicacao) => salvar('aplicacoes', { ...a, status: 'em_andamento' })
  const concluir = (a: Aplicacao) => salvar('aplicacoes', { ...a, status: 'concluida', fim: new Date().toISOString() })

  return (
    <>
      <CabecalhoPagina titulo="Agenda de campo" descricao="Aplicações e atendimentos em campo, por dia." />
      <div className="mb-4">
        <Abas abas={[{ id: 'semana', rotulo: 'Semana' }, { id: 'hoje', rotulo: 'Minhas operações de hoje' }]} ativa={aba} aoMudar={(id) => setAba(id as 'semana' | 'hoje')} />
      </div>

      {aba === 'semana' ? (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Button variante="secundario" icone={<ChevronLeft size={18} />} aria-label="Semana anterior" onClick={() => setRef(somarDias(ref, -7))} />
            <Button variante="secundario" onClick={() => setRef(new Date())}>Hoje</Button>
            <Button variante="secundario" icone={<ChevronRight size={18} />} aria-label="Próxima semana" onClick={() => setRef(somarDias(ref, 7))} />
            <span className="px-1 text-sm text-mata-suave">{semana[0].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })} a {semana[6].toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</span>
            <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
              <Select aria-label="Piloto" value={fPiloto} onChange={(e) => setFPiloto(e.target.value)} className="flex-1">
                <option value="todos">Todos os pilotos</option>
                {pilotos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </Select>
              <Select aria-label="Drone" value={fDrone} onChange={(e) => setFDrone(e.target.value)} className="flex-1">
                <option value="todos">Todos os drones</option>
                {[...new Set(aplicacoes.map((a) => a.equipamentoId))].map((id) => <option key={id} value={id}>{nomeDrone(id)}</option>)}
              </Select>
            </div>
          </div>
          {conflitos.size > 0 && (
            <p className="mb-4 flex items-start gap-2 rounded-campo border border-barro bg-barro-claro p-3 text-sm text-barro-texto">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" />
              {conflitos.size} {conflitos.size === 1 ? 'aplicação tem' : 'aplicações têm'} conflito de drone ou piloto no mesmo horário. Ajuste o horário ou troque o responsável.
            </p>
          )}
          <div className="grid gap-3 md:grid-cols-7">
            {semana.map((d) => {
              const { aps, cs } = conteudoDia(d)
              const k = chaveDia(d)
              return (
                <section key={k} className={cx('min-w-0 rounded-painel border bg-papel p-3', k === hoje ? 'border-lavoura' : 'border-linha')}>
                  <h2 className="mb-2 text-sm first-letter:uppercase"><span className="md:hidden">{diaLongo(d)}</span><span className="hidden md:inline">{nomeDia(d)} {d.getDate()}</span>{k === hoje && ' (hoje)'}</h2>
                  <div className="space-y-2">
                    {aps.map(cartaoAplicacao)}
                    {cs.map((c) => cartaoCompromisso(c.id))}
                    {aps.length + cs.length === 0 && <p className="text-xs text-mata-suave">Nada neste dia</p>}
                  </div>
                </section>
              )
            })}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="max-w-sm">
            <label className="mb-1 block text-sm text-mata-suave" htmlFor="piloto-hoje">Piloto</label>
            <Select id="piloto-hoje" value={pilotoSel} onChange={(e) => setPilotoHoje(e.target.value)}>
              {pilotos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </Select>
          </div>
          {doPiloto.length === 0 ? (
            <Painel><EstadoVazio icone={<CalendarDays size={28} />} titulo="Nenhuma operação hoje para este piloto" /></Painel>
          ) : doPiloto.map((a) => {
            const alertas = alertasClima(a.clima)
            const cf = conflitos.get(a.id)
            return (
              <Painel key={a.id} className={cx(cf && 'border-barro')}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="titulo text-lg">{a.fazenda}</p>
                      <p className="text-sm text-mata-suave">Talhão {a.talhao} · {a.areaHa} ha · {a.cultura}</p>
                    </div>
                    <Selo cor={COR[a.status]}>{ROTULO[a.status]}</Selo>
                  </div>
                  <p className="text-sm"><span className="num font-medium">{horaDe(a.inicio)}</span> · {a.produto} · {nomeDrone(a.equipamentoId)}</p>
                  {cf && <p className="flex items-start gap-1 text-sm text-barro-texto"><AlertTriangle size={16} className="mt-0.5 shrink-0" />Conflito: {cf.join('; ')}</p>}
                  <div className={cx('rounded-campo p-2 text-sm', alertas.length ? 'bg-ambar-claro text-ambar-texto' : 'bg-lavoura-claro text-lavoura-texto')}>
                    <p className="flex items-center gap-1"><CloudSun size={16} /><span className="num">{a.clima.tempC} °C · {a.clima.umidadePct}% · vento {a.clima.ventoKmh} km/h</span></p>
                    {alertas.map((t) => <p key={t} className="mt-1 flex items-start gap-1"><AlertTriangle size={14} className="mt-0.5 shrink-0" />{t}</p>)}
                  </div>
                  <div>
                    <p className="mb-1 text-sm font-medium">Checklist pré-voo</p>
                    <ul>
                      {a.checklistPreVoo.map((it, i) => (
                        <li key={i}>
                          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                            <input type="checkbox" className="size-[22px] shrink-0 accent-lavoura" checked={it.feito} onChange={() => marcar(a, i)} />
                            <span className={it.feito ? 'text-mata-suave line-through' : ''}>{it.texto}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {a.status === 'agendada' && <Button tamanho="lg" icone={<Play size={18} />} onClick={() => iniciar(a)}>Iniciar</Button>}
                    {a.status === 'em_andamento' && <Button tamanho="lg" icone={<CheckCircle2 size={18} />} onClick={() => concluir(a)}>Concluir</Button>}
                    <Link to={`/operacoes/${a.id}`} className="inline-flex min-h-11 items-center text-sm text-ceu-texto">Ver operação</Link>
                  </div>
                </div>
              </Painel>
            )
          })}
        </div>
      )}
    </>
  )
}
