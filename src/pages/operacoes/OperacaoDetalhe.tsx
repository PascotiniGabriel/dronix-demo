import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Check, Play, Printer, X } from 'lucide-react'
import { Button, CabecalhoPagina, EstadoVazio, Painel, Selo, cx } from '@/components/ui'
import { useStore } from '@/store'
import { alertasClima, conflitosAplicacoes, FAIXA_CLIMA } from '@/lib/campo'
import { dataHora, numero } from '@/lib/format'
import type { Aplicacao } from '@/types'
import { nomeDrone, SeloClima, SeloConflito, SeloStatusAplicacao } from './comum'

function area(poli: [number, number][]): string {
  return poli.map(([x, y]) => `${x},${y}`).join(' ')
}

function Dado({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return <div><dt className="text-xs text-mata-suave">{rotulo}</dt><dd className="mt-0.5 text-sm">{children || '-'}</dd></div>
}

export default function OperacaoDetalhe() {
  const { id } = useParams()
  const todas = useStore((s) => s.aplicacoes)
  const clientes = useStore((s) => s.clientes)
  const equipamentos = useStore((s) => s.equipamentos)
  const modelos = useStore((s) => s.modelos)
  const pilotos = useStore((s) => s.pilotos)
  const orcamentos = useStore((s) => s.orcamentos)
  const salvar = useStore((s) => s.salvar)
  const a = todas.find((x) => x.id === id)
  const conflitos = useMemo(() => conflitosAplicacoes(todas).get(id ?? '') ?? [], [todas, id])

  if (!a) return <EstadoVazio titulo="Operação não encontrada" texto="Ela pode ter sido removida." acao={<Link to="/operacoes" className="text-ceu-texto underline">Voltar às operações</Link>} />

  const cliente = clientes.find((c) => c.id === a.clienteId)
  const piloto = pilotos.find((p) => p.id === a.pilotoId)
  const drone = nomeDrone(equipamentos.find((e) => e.id === a.equipamentoId), modelos)
  const orc = orcamentos.find((o) => o.id === a.orcamentoId)
  const alertas = alertasClima(a.clima)
  const encerrada = a.status === 'concluida' || a.status === 'cancelada'
  const atualizar = (p: Partial<Aplicacao>) => salvar('aplicacoes', { ...a, ...p })
  const marcar = (i: number) => atualizar({ checklistPreVoo: a.checklistPreVoo.map((it, k) => (k === i ? { ...it, feito: !it.feito } : it)) })
  const feitos = a.checklistPreVoo.filter((i) => i.feito).length

  const itemClima = (rotulo: string, valor: string, fora: boolean, faixa: string) => (
    <div className={cx('rounded-campo border p-3', fora ? 'border-ambar bg-ambar-claro' : 'border-linha')}>
      <div className="text-xs text-mata-suave">{rotulo}</div>
      <div className="num text-xl font-semibold">{valor}</div>
      <div className={cx('text-xs', fora ? 'text-ambar-texto' : 'text-mata-suave')}>Faixa recomendada: {faixa}</div>
    </div>
  )

  return (
    <div>
      <div className="nao-imprimir">
        <Link to="/operacoes" className="mb-2 inline-flex h-10 items-center gap-1 text-sm text-ceu-texto hover:underline"><ArrowLeft size={16} /> Operações</Link>
        <CabecalhoPagina
          titulo={<span className="flex flex-wrap items-center gap-2">Operação {a.numero} <SeloStatusAplicacao status={a.status} /><SeloClima alertas={encerrada ? [] : alertas} /><SeloConflito textos={conflitos} /></span>}
          descricao={`${cliente?.nome ?? '-'} · ${a.fazenda} · ${a.talhao}`}
          acoes={<>
            {a.status === 'agendada' && <Button icone={<Play size={16} />} onClick={() => atualizar({ status: 'em_andamento' })}>Iniciar</Button>}
            {a.status === 'em_andamento' && <Button icone={<Check size={16} />} onClick={() => atualizar({ status: 'concluida', fim: new Date().toISOString() })}>Concluir</Button>}
            {!encerrada && <Button variante="secundario" icone={<X size={16} />} onClick={() => atualizar({ status: 'cancelada' })}>Cancelar</Button>}
            <Button variante="secundario" icone={<Printer size={16} />} onClick={() => window.print()}>Imprimir receituário</Button>
          </>}
        />

        {conflitos.length > 0 && (
          <div role="alert" className="mb-4 rounded-painel border border-barro bg-barro-claro p-3 text-sm text-barro-texto">
            <div className="flex items-center gap-2 font-medium"><AlertTriangle size={16} /> Conflito de agenda</div>
            <ul className="mt-1 list-inside list-disc">{conflitos.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Painel titulo="Dados da operação">
              <dl className="grid gap-4 sm:grid-cols-3">
                <Dado rotulo="Cliente">{cliente?.nome}</Dado>
                <Dado rotulo="Fazenda">{a.fazenda}</Dado>
                <Dado rotulo="Município/UF">{a.municipio}/{a.uf}</Dado>
                <Dado rotulo="Talhão">{a.talhao}</Dado>
                <Dado rotulo="Área"><span className="num">{numero(a.areaHa)} ha</span></Dado>
                <Dado rotulo="Cultura">{a.cultura}</Dado>
                <Dado rotulo="Produto">{a.produto}{a.classe && <span className="text-mata-suave"> ({a.classe})</span>}</Dado>
                <Dado rotulo="Registro MAPA">{a.registroMapa}</Dado>
                <Dado rotulo="Dose"><span className="num">{numero(a.doseLHa, 2)} L/ha</span></Dado>
                <Dado rotulo="Vazão de calda"><span className="num">{numero(a.vazaoLHa, 1)} L/ha</span></Dado>
                <Dado rotulo="Volume de produto"><span className="num">{numero(a.volumeL, 2)} L</span></Dado>
                <Dado rotulo="Drone">{drone}</Dado>
                <Dado rotulo="Piloto">{piloto?.nome}</Dado>
                <Dado rotulo="Início"><span className="num">{dataHora(a.inicio)}</span></Dado>
                <Dado rotulo="Fim"><span className="num">{a.fim ? dataHora(a.fim) : ''}</span></Dado>
              </dl>
              {orc && <p className="mt-4 text-sm">Origem: <Link to={`/orcamentos/${orc.id}`} className="text-ceu-texto hover:underline">orçamento {orc.numero}</Link></p>}
              {a.observacoes && <p className="mt-2 text-sm text-mata-suave">{a.observacoes}</p>}
            </Painel>

            <Painel titulo="Condições meteorológicas">
              <div className="grid gap-3 sm:grid-cols-3">
                {itemClima('Temperatura', `${a.clima.tempC} °C`, a.clima.tempC > FAIXA_CLIMA.tempMax, `até ${FAIXA_CLIMA.tempMax} °C`)}
                {itemClima('Umidade', `${a.clima.umidadePct}%`, a.clima.umidadePct < FAIXA_CLIMA.umidadeMin, `a partir de ${FAIXA_CLIMA.umidadeMin}%`)}
                {itemClima('Vento', `${a.clima.ventoKmh} km/h`, a.clima.ventoKmh > FAIXA_CLIMA.ventoMax, `até ${FAIXA_CLIMA.ventoMax} km/h`)}
              </div>
              {alertas.length > 0 && (
                <div role="alert" className="mt-3 rounded-campo bg-ambar-claro p-3 text-sm text-ambar-texto">
                  <div className="flex items-center gap-2 font-medium"><AlertTriangle size={16} /> Clima fora da faixa recomendada</div>
                  <ul className="mt-1 list-inside list-disc">{alertas.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
              )}
            </Painel>

            <Painel titulo="Checklist pré-voo" acoes={<Selo cor={feitos === a.checklistPreVoo.length ? 'verde' : 'neutro'}>{feitos} de {a.checklistPreVoo.length}</Selo>}>
              <ul className="space-y-1">
                {a.checklistPreVoo.map((it, i) => (
                  <li key={it.texto}>
                    <label className="flex min-h-10 cursor-pointer items-center gap-3 rounded-campo px-2 hover:bg-nevoa">
                      <input type="checkbox" checked={it.feito} onChange={() => marcar(i)} className="size-5 accent-lavoura" />
                      <span className={cx('text-sm', it.feito && 'text-mata-suave line-through')}>{it.texto}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </Painel>
          </div>

          <div className="space-y-4">
            <Painel titulo="Talhão">
              <svg viewBox="0 0 100 100" role="img" aria-label={`Contorno do talhão ${a.talhao}, ${numero(a.areaHa)} hectares`} className="w-full rounded-campo bg-nevoa">
                <polygon points={area(a.poligono)} className="fill-lavoura-claro stroke-lavoura" strokeWidth={1.5} strokeLinejoin="round" />
                <text x="50" y="52" textAnchor="middle" className="fill-mata text-[7px] font-semibold">{numero(a.areaHa)} ha</text>
              </svg>
              <p className="mt-2 text-xs text-mata-suave">Desenho esquemático, fora de escala.</p>
            </Painel>
            <Painel titulo="Receituário agronômico">
              <dl className="space-y-3">
                <Dado rotulo="Número">{a.receituario.numero}</Dado>
                <Dado rotulo="Responsável técnico">{a.receituario.responsavel}</Dado>
                <Dado rotulo="CREA">{a.receituario.crea}</Dado>
              </dl>
            </Painel>
          </div>
        </div>
      </div>

      <div className="folha-impressao folha-claro hidden text-mata">
        <h1 className="text-xl">Receituário agronômico {a.receituario.numero}</h1>
        <p className="mt-1 text-sm">Operação {a.numero} · emitido em {dataHora(new Date().toISOString())}</p>
        <table className="mt-4 w-full border-collapse text-sm">
          <tbody>
            {([
              ['Cliente', cliente?.nome], ['Fazenda', a.fazenda], ['Município/UF', `${a.municipio}/${a.uf}`], ['Talhão', a.talhao],
              ['Cultura', a.cultura], ['Área', `${numero(a.areaHa)} ha`], ['Produto', a.produto], ['Registro MAPA', a.registroMapa],
              ['Dose', `${numero(a.doseLHa, 2)} L/ha`], ['Vazão de calda', `${numero(a.vazaoLHa, 1)} L/ha`], ['Volume de produto', `${numero(a.volumeL, 2)} L`],
              ['Drone', drone], ['Piloto', piloto?.nome], ['Data e hora', dataHora(a.inicio)],
            ] as [string, string | undefined][]).map(([r, v]) => (
              <tr key={r} className="border-b border-linha"><th className="w-1/3 py-1.5 pr-2 text-left font-medium">{r}</th><td className="py-1.5">{v || '-'}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="mt-12 w-72 border-t border-mata pt-1 text-sm">
          {a.receituario.responsavel || 'Responsável técnico'}<br />{a.receituario.crea}
        </div>
      </div>
    </div>
  )
}
