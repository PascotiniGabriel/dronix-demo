import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, BatteryWarning, Wrench } from 'lucide-react'
import { useStore } from '@/store'
import { useFiltroEmpresa } from '@/lib/empresas'
import { nomeModeloCompleto } from '@/store/marcas'
import { resumoFrota } from '@/lib/campo'
import { numero } from '@/lib/format'
import { Abas, Button, CabecalhoPagina, EstadoVazio, Indicador, Painel, Selo, toast } from '@/components/ui'
import type { Equipamento } from '@/types'
import { abrirOSDoDrone, motivosOS } from './frotaUtil'

export default function Frota() {
  const navegar = useNavigate()
  const equipamentos = useStore((s) => s.equipamentos)
  const clientes = useStore((s) => s.clientes)
  const modelos = useStore((s) => s.modelos)
  const voos = useStore((s) => s.voos)
  const baterias = useStore((s) => s.baterias)
  const planos = useStore((s) => s.planosPreventivos)
  const { filtrar } = useFiltroEmpresa()
  const [filtro, setFiltro] = useState<'todos' | 'alerta'>('todos')

  const linhas = useMemo(() => {
    const ids = new Set(filtrar(clientes).map((c) => c.id))
    const eqs = equipamentos.filter((e) => ids.has(e.clienteId) && (e.compradoConosco || clientes.find((c) => c.id === e.clienteId)?.suporte))
    return resumoFrota({ equipamentos: eqs, voos, baterias, planosPreventivos: planos, modelos }).map((r) => {
      const eq = eqs.find((e) => e.id === r.equipamentoId)!
      const bats = baterias.filter((b) => b.equipamentoId === eq.id)
      const saude = bats.length ? Math.round(bats.reduce((a, b) => a + b.saudePct, 0) / bats.length) : undefined
      return { r, eq, saude, cliente: clientes.find((c) => c.id === eq.clienteId), motivos: motivosOS(eq, planos, baterias) }
    })
  }, [equipamentos, clientes, voos, baterias, planos, modelos, filtrar])

  const comAlerta = linhas.filter((l) => l.r.alertasBateria > 0 || l.r.revisaoDevida)
  const vistas = filtro === 'alerta' ? comAlerta : linhas
  const tot = linhas.reduce((a, l) => ({ h: a.h + l.r.horas, v: a.v + l.r.voos, ha: a.ha + l.r.areaHa }), { h: 0, v: 0, ha: 0 })

  const abrir = (eq: Equipamento, motivos: string[]) => {
    const id = abrirOSDoDrone(eq, motivos)
    toast.sucesso('OS aberta')
    navegar(`/os/${id}`)
  }

  return (
    <>
      <CabecalhoPagina titulo="Frota" descricao="Horas de voo, baterias e revisões de cada drone." />
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador rotulo="Drones" valor={String(linhas.length)} />
        <Indicador rotulo="Horas de voo" valor={numero(tot.h, 1)} />
        <Indicador rotulo="Voos registrados" valor={numero(tot.v)} />
        <Indicador rotulo="Área aplicada (ha)" valor={numero(tot.ha, 1)} />
      </div>
      <div className="mb-4">
        <Abas abas={[{ id: 'todos', rotulo: 'Todos', contagem: linhas.length }, { id: 'alerta', rotulo: 'Com alerta', contagem: comAlerta.length }]}
          ativa={filtro} aoMudar={(id) => setFiltro(id as 'todos' | 'alerta')} />
      </div>
      {vistas.length === 0 ? (
        <Painel><EstadoVazio titulo="Nenhum drone nesta lista" /></Painel>
      ) : (
        <div className="space-y-3">
          {vistas.map(({ r, eq, saude, cliente, motivos }) => (
            <Painel key={eq.id}>
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <button type="button" onClick={() => navegar(`/frota/${eq.id}`)} className="min-h-10 min-w-0 text-left">
                  <p className="titulo text-base">{eq.apelido ?? nomeModeloCompleto(eq.modeloId, modelos)}</p>
                  <p className="text-sm text-mata-suave">{nomeModeloCompleto(eq.modeloId, modelos)} · <span className="serial">{eq.serial}</span></p>
                  <p className="text-sm text-mata-suave">{cliente?.nome ?? 'Sem dono'}</p>
                </button>
                <dl className="grid grid-cols-3 gap-4 text-sm md:gap-8">
                  <div><dt className="text-mata-suave">Horas</dt><dd className="num">{numero(r.horas, 1)}</dd></div>
                  <div><dt className="text-mata-suave">Voos</dt><dd className="num">{numero(r.voos)}</dd></div>
                  <div><dt className="text-mata-suave">Área (ha)</dt><dd className="num">{numero(r.areaHa, 1)}</dd></div>
                </dl>
                <div className="flex flex-wrap items-center gap-2 md:justify-end">
                  <Selo cor={saude === undefined ? 'neutro' : saude < 70 ? 'vermelho' : saude < 85 ? 'ambar' : 'verde'}>
                    {saude === undefined ? 'Sem baterias' : `Baterias ${saude}%`}
                  </Selo>
                  {r.alertasBateria > 0 && <Selo cor="vermelho" icone={<BatteryWarning size={14} />}>{r.alertasBateria} para trocar</Selo>}
                  {r.revisaoDevida && <Selo cor="ambar" icone={<AlertTriangle size={14} />}>Revisão devida</Selo>}
                  {motivos.length > 0 && <Button tamanho="sm" icone={<Wrench size={16} />} onClick={() => abrir(eq, motivos)}>Abrir OS</Button>}
                </div>
              </div>
            </Painel>
          ))}
        </div>
      )}
    </>
  )
}
