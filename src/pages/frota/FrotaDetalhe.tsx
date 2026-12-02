import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { BatteryCharging, Wrench } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useStore } from '@/store'
import { nomeModeloCompleto } from '@/store/marcas'
import { bateriaPrecisaTroca, proximaRevisao } from '@/lib/campo'
import { dataCurta, dataHora, numero } from '@/lib/format'
import { ESTILO_TOOLTIP } from '@/lib/graficos'
import { Button, CabecalhoPagina, EstadoVazio, Painel, Selo, toast } from '@/components/ui'
import { abrirOSDoDrone, motivosOS } from './frotaUtil'

export default function FrotaDetalhe() {
  const { id } = useParams()
  const navegar = useNavigate()
  const equipamentos = useStore((s) => s.equipamentos)
  const clientes = useStore((s) => s.clientes)
  const modelos = useStore((s) => s.modelos)
  const voos = useStore((s) => s.voos)
  const baterias = useStore((s) => s.baterias)
  const planos = useStore((s) => s.planosPreventivos)
  const pilotos = useStore((s) => s.pilotos)
  const salvar = useStore((s) => s.salvar)

  const eq = equipamentos.find((e) => e.id === id)
  const meus = useMemo(() => voos.filter((v) => v.equipamentoId === id).sort((a, b) => b.data.localeCompare(a.data)), [voos, id])
  const bats = useMemo(() => baterias.filter((b) => b.equipamentoId === id), [baterias, id])
  const dados = useMemo(() => {
    const m = new Map<string, { mes: string; horas: number; area: number }>()
    for (const v of [...meus].reverse()) {
      const d = new Date(v.data)
      const k = `${d.getFullYear()}-${d.getMonth()}`
      const x = m.get(k) ?? { mes: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), horas: 0, area: 0 }
      x.horas += v.duracaoMin / 60
      x.area += v.areaHa
      m.set(k, x)
    }
    return [...m.values()].map((x) => ({ ...x, horas: Math.round(x.horas * 10) / 10, area: Math.round(x.area * 10) / 10 }))
  }, [meus])

  if (!eq) return <Painel><EstadoVazio titulo="Drone não encontrado" acao={<Link className="text-ceu-texto" to="/frota">Voltar à frota</Link>} /></Painel>

  const cliente = clientes.find((c) => c.id === eq.clienteId)
  const plano = planos.find((p) => p.equipamentoId === eq.id && p.ativo)
  const prox = plano ? proximaRevisao(plano) : undefined
  const motivos = motivosOS(eq, planos, baterias)

  const trocar = (bId: string) => {
    const b = baterias.find((x) => x.id === bId)
    if (!b) return
    salvar('baterias', { ...b, ciclos: 0, saudePct: 100 })
    toast.sucesso('Troca de bateria registrada')
  }
  const abrir = () => { const osId = abrirOSDoDrone(eq, motivos); toast.sucesso('OS aberta'); navegar(`/os/${osId}`) }

  return (
    <>
      <CabecalhoPagina titulo={eq.apelido ?? nomeModeloCompleto(eq.modeloId, modelos)}
        descricao={<>{nomeModeloCompleto(eq.modeloId, modelos)} · <span className="serial">{eq.serial}</span> · {cliente?.nome ?? 'Sem dono'}</>}
        acoes={motivos.length > 0 ? <Button icone={<Wrench size={18} />} onClick={abrir}>Abrir OS</Button> : <Link to="/frota" className="inline-flex min-h-10 items-center text-sm text-ceu-texto">Voltar à frota</Link>} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Painel titulo="Dados do drone">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-mata-suave">Horas de voo</dt><dd className="num">{numero(eq.horasVoo, 1)}</dd></div>
            <div className="flex justify-between"><dt className="text-mata-suave">Voos registrados</dt><dd className="num">{meus.length}</dd></div>
            <div className="flex justify-between"><dt className="text-mata-suave">Área aplicada</dt><dd className="num">{numero(eq.hectares, 1)} ha</dd></div>
            {eq.garantiaAte && <div className="flex justify-between"><dt className="text-mata-suave">Garantia até</dt><dd>{dataCurta(eq.garantiaAte)}</dd></div>}
          </dl>
        </Painel>
        <Painel titulo="Manutenção preventiva" className="lg:col-span-2">
          {plano ? (
            <div className="space-y-2 text-sm">
              <p>Plano a cada {[plano.cadaHoras && `${plano.cadaHoras} h`, plano.cadaMeses && `${plano.cadaMeses} meses`].filter(Boolean).join(' ou ')}.</p>
              <p>Última revisão: {dataCurta(plano.ultimaRevisaoEm)}, aos {plano.ultimaRevisaoHoras} h.</p>
              <p>Próxima revisão: {[prox?.horas !== undefined && `aos ${prox.horas} h`, prox?.data && `até ${dataCurta(prox.data)}`].filter(Boolean).join(' ou ')}.</p>
              {motivos.length > 0 && <div className="flex flex-wrap gap-2 [&_span]:whitespace-normal">{motivos.map((m) => <Selo key={m} cor="ambar">{m}</Selo>)}</div>}
            </div>
          ) : <p className="text-sm text-mata-suave">Este drone não tem plano de manutenção preventiva.</p>}
        </Painel>
      </div>

      <Painel titulo="Horas e área por mês" className="mt-4">
        {dados.length === 0 ? <EstadoVazio titulo="Sem voos registrados" /> : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados}>
                <CartesianGrid stroke="var(--color-linha)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} width={36} />
                <Tooltip contentStyle={ESTILO_TOOLTIP} />
                <Legend />
                <Bar dataKey="horas" name="Horas" fill="var(--color-lavoura)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="area" name="Área (ha)" fill="var(--color-ceu)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Painel>

      <Painel titulo="Baterias" className="mt-4">
        {bats.length === 0 ? <EstadoVazio titulo="Nenhuma bateria associada" /> : (
          <ul className="divide-y divide-linha">
            {bats.map((b) => (
              <li key={b.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 sm:w-1/4"><span className="serial text-sm">{b.serial}</span></div>
                <div className="flex-1 sm:max-w-xs">
                  <div className="mb-1 flex justify-between text-xs text-mata-suave"><span>Ciclos</span><span className="num">{b.ciclos} de {b.cicloMax}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-mata/10"><div className={bateriaPrecisaTroca(b) ? 'h-full bg-barro' : 'h-full bg-lavoura'} style={{ width: `${Math.min(100, (b.ciclos / b.cicloMax) * 100)}%` }} /></div>
                </div>
                <div className="flex items-center gap-2 text-sm"><span className="num">Saúde {b.saudePct}%</span>{bateriaPrecisaTroca(b) && <Selo cor="vermelho">Trocar</Selo>}</div>
                <Button variante="secundario" tamanho="sm" icone={<BatteryCharging size={16} />} onClick={() => trocar(b.id)}>Registrar troca de bateria</Button>
              </li>
            ))}
          </ul>
        )}
      </Painel>

      <Painel titulo="Voos recentes" className="mt-4">
        {meus.length === 0 ? <EstadoVazio titulo="Sem voos registrados" /> : (
          <ul className="divide-y divide-linha text-sm">
            {meus.slice(0, 10).map((v) => (
              <li key={v.id} className="flex flex-wrap justify-between gap-x-4 py-2.5">
                <span>{dataHora(v.data)}</span>
                <span className="text-mata-suave">{pilotos.find((p) => p.id === v.pilotoId)?.nome ?? 'Piloto não informado'}</span>
                <span className="num">{v.duracaoMin} min · {numero(v.areaHa, 1)} ha</span>
              </li>
            ))}
          </ul>
        )}
      </Painel>
    </>
  )
}
