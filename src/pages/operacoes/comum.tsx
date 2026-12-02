import { Link } from 'react-router-dom'
import { AlertTriangle, CloudSun } from 'lucide-react'
import { Selo, type CorSelo } from '@/components/ui'
import type { Aplicacao, Equipamento, ModeloDrone } from '@/types'

export const ROTULO_STATUS: Record<Aplicacao['status'], string> = {
  agendada: 'Agendada', em_andamento: 'Em andamento', concluida: 'Concluída', cancelada: 'Cancelada',
}
const COR_STATUS: Record<Aplicacao['status'], CorSelo> = {
  agendada: 'azul', em_andamento: 'ambar', concluida: 'verde', cancelada: 'neutro',
}
export const SeloStatusAplicacao = ({ status }: { status: Aplicacao['status'] }) => <Selo cor={COR_STATUS[status]}>{ROTULO_STATUS[status]}</Selo>

export const SeloClima = ({ alertas }: { alertas: string[] }) =>
  alertas.length ? <Selo cor="ambar" icone={<CloudSun size={12} />}>Clima fora da faixa</Selo> : null
export const SeloConflito = ({ textos }: { textos?: string[] }) =>
  textos?.length ? <Selo cor="vermelho" icone={<AlertTriangle size={12} />}>Conflito de agenda</Selo> : null

export function nomeDrone(e: Equipamento | undefined, modelos: ModeloDrone[]): string {
  if (!e) return 'Sem drone'
  return `${modelos.find((m) => m.id === e.modeloId)?.nome ?? 'Drone'} · ${e.serial}`
}

export const LinkFrota = ({ children = 'Ver frota' }: { children?: string }) => (
  <Link to="/frota" className="text-ceu-texto underline-offset-2 hover:underline">{children}</Link>
)

/** Valor de input datetime-local (hora local) a partir de uma data. */
export function paraInputData(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export const POLIGONO_PADRAO: [number, number][] = [[12, 20], [78, 12], [90, 48], [70, 85], [18, 78]]

export const CHECKLIST_PADRAO = [
  'Bateria carregada e travada', 'Hélices e braços sem trinca', 'Bicos limpos e vazão calibrada',
  'Tanque com a calda preparada e identificada', 'Área isolada e vizinhos avisados', 'Clima conferido (vento, umidade e temperatura)',
]

export const proximoNumeroAplicacao = (aps: Aplicacao[]): number => aps.reduce((m, a) => Math.max(m, a.numero), 0) + 1
