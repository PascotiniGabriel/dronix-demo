// Funções puras de campo (pulverização), frota, documentos e preventiva. Usadas por telas, Início e Assistente.
import type { Aplicacao, Bateria, Dados, Equipamento, PlanoPreventivo } from '@/types'

export const FAIXA_CLIMA = { tempMax: 35, umidadeMin: 55, ventoMax: 10 }

/** Textos de alerta para o clima fora da faixa segura de aplicação. Lista vazia = dentro da faixa. */
export function alertasClima(c: Aplicacao['clima']): string[] {
  const a: string[] = []
  if (c.ventoKmh > FAIXA_CLIMA.ventoMax) a.push(`Vento de ${c.ventoKmh} km/h, acima de ${FAIXA_CLIMA.ventoMax} km/h: risco de deriva`)
  if (c.umidadePct < FAIXA_CLIMA.umidadeMin) a.push(`Umidade de ${c.umidadePct}%, abaixo de ${FAIXA_CLIMA.umidadeMin}%: risco de evaporação da calda`)
  if (c.tempC > FAIXA_CLIMA.tempMax) a.push(`Temperatura de ${c.tempC} °C, acima de ${FAIXA_CLIMA.tempMax} °C`)
  return a
}

const DIA_MS = 86_400_000
const inicioDoDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/** Situação de um documento pela validade (ISO). Atenção = vence em até 30 dias. */
export function statusDocumento(validade: string, hoje: Date = new Date()): { nivel: 'ok' | 'atencao' | 'vencido'; dias: number; rotulo: string } {
  const dias = Math.round((inicioDoDia(new Date(validade)) - inicioDoDia(hoje)) / DIA_MS)
  if (dias < 0) {
    const n = -dias
    return { nivel: 'vencido', dias, rotulo: `vencido há ${n} ${n === 1 ? 'dia' : 'dias'}` }
  }
  if (dias <= 30) return { nivel: 'atencao', dias, rotulo: dias === 0 ? 'vence hoje' : `vence em ${dias} ${dias === 1 ? 'dia' : 'dias'}` }
  return { nivel: 'ok', dias, rotulo: 'ok' }
}

const DURACAO_PADRAO_MS = 2 * 3_600_000
function intervalo(a: Aplicacao): [number, number] {
  const i = new Date(a.inicio).getTime()
  return [i, a.fim ? new Date(a.fim).getTime() : i + DURACAO_PADRAO_MS]
}

/** id da aplicação -> textos de conflito (mesmo drone ou mesmo piloto em horário sobreposto). Canceladas são ignoradas. */
export function conflitosAplicacoes(aps: Aplicacao[]): Map<string, string[]> {
  const r = new Map<string, string[]>()
  const ativas = aps.filter((a) => a.status !== 'cancelada')
  const add = (id: string, t: string) => r.set(id, [...(r.get(id) ?? []), t])
  for (let i = 0; i < ativas.length; i++) {
    for (let j = i + 1; j < ativas.length; j++) {
      const a = ativas[i], b = ativas[j]
      const [a1, a2] = intervalo(a), [b1, b2] = intervalo(b)
      if (a1 >= b2 || b1 >= a2) continue
      if (a.equipamentoId === b.equipamentoId) { add(a.id, `Mesmo drone em 'Aplicação ${b.numero}'`); add(b.id, `Mesmo drone em 'Aplicação ${a.numero}'`) }
      if (a.pilotoId === b.pilotoId) { add(a.id, `Mesmo piloto em 'Aplicação ${b.numero}'`); add(b.id, `Mesmo piloto em 'Aplicação ${a.numero}'`) }
    }
  }
  return r
}

export const bateriaPrecisaTroca = (b: Bateria): boolean => b.saudePct < 70 || b.ciclos >= b.cicloMax * 0.9

/** Próxima revisão prevista: por horas de voo e/ou por data (ISO). */
export interface ProximaRevisao { horas?: number; data?: string }
export interface PreventivaDevida { plano: PlanoPreventivo; motivo: string; proxima: ProximaRevisao }

function somarMeses(iso: string, meses: number): Date {
  const d = new Date(iso)
  d.setMonth(d.getMonth() + meses)
  return d
}

export function proximaRevisao(p: PlanoPreventivo): ProximaRevisao {
  return {
    horas: p.cadaHoras ? p.ultimaRevisaoHoras + p.cadaHoras : undefined,
    data: p.cadaMeses ? somarMeses(p.ultimaRevisaoEm, p.cadaMeses).toISOString() : undefined,
  }
}

/** Planos ativos cuja revisão venceu por horas de voo ou por meses. */
export function preventivasDevidas(planos: PlanoPreventivo[], equipamentos: Equipamento[], hoje: Date = new Date()): PreventivaDevida[] {
  const r: PreventivaDevida[] = []
  for (const plano of planos) {
    if (!plano.ativo) continue
    const eq = equipamentos.find((e) => e.id === plano.equipamentoId)
    const proxima = proximaRevisao(plano)
    const motivos: string[] = []
    if (proxima.horas !== undefined && eq && eq.horasVoo >= proxima.horas) motivos.push(`${eq.horasVoo} h de voo (revisão prevista aos ${proxima.horas} h)`)
    if (proxima.data && new Date(proxima.data).getTime() <= hoje.getTime()) motivos.push('prazo em meses vencido')
    if (motivos.length) r.push({ plano, motivo: motivos.join('; '), proxima })
  }
  return r
}

export interface ResumoEquipamento {
  equipamentoId: string; horas: number; voos: number; areaHa: number; baterias: number; alertasBateria: number
  proximaRevisaoHoras?: number; revisaoDevida: boolean
}

/** Uma linha por equipamento: horas, voos registrados, área, baterias e situação da revisão preventiva. */
export function resumoFrota(s: Pick<Dados, 'equipamentos' | 'voos' | 'baterias' | 'planosPreventivos' | 'modelos'>, hoje: Date = new Date()): ResumoEquipamento[] {
  const devidas = new Set(preventivasDevidas(s.planosPreventivos, s.equipamentos, hoje).map((d) => d.plano.equipamentoId))
  return s.equipamentos.map((e) => {
    const voos = s.voos.filter((v) => v.equipamentoId === e.id)
    const bats = s.baterias.filter((b) => b.equipamentoId === e.id)
    const plano = s.planosPreventivos.find((p) => p.ativo && p.equipamentoId === e.id && p.cadaHoras)
    return {
      equipamentoId: e.id,
      horas: e.horasVoo,
      voos: voos.length,
      areaHa: Math.round(voos.reduce((a, v) => a + v.areaHa, 0) * 10) / 10,
      baterias: bats.length,
      alertasBateria: bats.filter(bateriaPrecisaTroca).length,
      proximaRevisaoHoras: plano?.cadaHoras ? plano.ultimaRevisaoHoras + plano.cadaHoras : undefined,
      revisaoDevida: devidas.has(e.id),
    }
  })
}

// ---------------------------------------------------------------- Relatório MAPA

const mesmoMes = (iso: string, mes: Date) => { const d = new Date(iso); return d.getFullYear() === mes.getFullYear() && d.getMonth() === mes.getMonth() }

export interface LinhaMapa { municipio: string; uf: string; produto: string; registroMapa: string; volumeL: number; areaHa: number; doseMediaLHa: number }

/** Consolida as aplicações concluídas do mês por município, UF, produto e registro. */
export function relatorioMapa(aps: Aplicacao[], mes: Date): LinhaMapa[] {
  const m = new Map<string, LinhaMapa>()
  for (const a of aps) {
    if (a.status !== 'concluida' || !mesmoMes(a.inicio, mes)) continue
    const k = [a.municipio, a.uf, a.produto, a.registroMapa].join('|')
    const l = m.get(k) ?? { municipio: a.municipio, uf: a.uf, produto: a.produto, registroMapa: a.registroMapa, volumeL: 0, areaHa: 0, doseMediaLHa: 0 }
    l.volumeL += a.volumeL
    l.areaHa += a.areaHa
    m.set(k, l)
  }
  return [...m.values()]
    .map((l) => ({ ...l, doseMediaLHa: l.areaHa ? Math.round((l.volumeL / l.areaHa) * 1000) / 1000 : 0, volumeL: Math.round(l.volumeL * 100) / 100, areaHa: Math.round(l.areaHa * 100) / 100 }))
    .sort((a, b) => a.uf.localeCompare(b.uf) || a.municipio.localeCompare(b.municipio) || a.produto.localeCompare(b.produto))
}

/** Prazo de entrega do mapa: dia 15 do mês seguinte. */
export const prazoMapa = (mes: Date): Date => new Date(mes.getFullYear(), mes.getMonth() + 1, 15, 12, 0, 0, 0)

const num = (n: number, casas = 2) => n.toFixed(casas).replace('.', ',')
const cel = (t: string) => (/[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t)

/** CSV com ';' como separador e vírgula decimal. */
export function csvRelatorioMapa(linhas: LinhaMapa[]): string {
  const cab = ['Município', 'UF', 'Produto', 'Registro MAPA', 'Volume (L)', 'Área (ha)', 'Dose média (L/ha)']
  const corpo = linhas.map((l) => [cel(l.municipio), l.uf, cel(l.produto), cel(l.registroMapa), num(l.volumeL), num(l.areaHa), num(l.doseMediaLHa, 3)])
  return [cab, ...corpo].map((r) => r.join(';')).join('\r\n')
}

/** Hectares aplicados (concluídos) no mês; sem `mes`, o mês atual. */
export function hectaresNoMes(aps: Aplicacao[], mes: Date = new Date()): number {
  return Math.round(aps.filter((a) => a.status === 'concluida' && mesmoMes(a.inicio, mes)).reduce((s, a) => s + a.areaHa, 0) * 100) / 100
}

/** Baixa um arquivo no navegador (CSV ganha BOM para abrir com acentos no Excel). */
export function baixarArquivo(nome: string, conteudo: string, tipo = 'text/csv;charset=utf-8'): void {
  const bom = tipo.startsWith('text/csv') ? '﻿' : ''
  const url = URL.createObjectURL(new Blob([bom + conteudo], { type: tipo }))
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
