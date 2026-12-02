import type { Bateria, Equipamento, OrdemServico, PlanoPreventivo } from '@/types'
import { useStore } from '@/store'
import { preventivasDevidas, bateriaPrecisaTroca } from '@/lib/campo'

/** Motivos que justificam abrir uma OS para o drone (revisão devida e baterias a trocar). */
export function motivosOS(eq: Equipamento, planos: PlanoPreventivo[], baterias: Bateria[]): string[] {
  const m: string[] = []
  const meus = planos.filter((p) => p.equipamentoId === eq.id)
  for (const d of preventivasDevidas(meus, [eq])) m.push(`Manutenção preventiva devida: ${d.motivo}`)
  const bs = baterias.filter((b) => b.equipamentoId === eq.id && bateriaPrecisaTroca(b))
  if (bs.length) m.push(`Trocar ${bs.length === 1 ? 'a bateria' : `${bs.length} baterias`}: ${bs.map((b) => b.serial).join(', ')}`)
  return m
}

/** Cria a OS (status recebido) e devolve o id. */
export function abrirOSDoDrone(eq: Equipamento, motivos: string[]): string {
  const st = useStore.getState()
  const numero = st.proximoNumero('os')
  const agora = new Date().toISOString()
  const tec = st.usuarios.find((u) => u.papel === 'Técnico') ?? st.usuarios[0]
  const cli = st.clientes.find((c) => c.id === eq.clienteId)
  const os: OrdemServico = {
    id: `os-${numero}`, numero, clienteId: eq.clienteId, equipamentoId: eq.id, status: 'recebido',
    abertura: agora, previsao: new Date(Date.now() + 5 * 86_400_000).toISOString(),
    tecnico: tec?.nome ?? '', relatoCliente: `${motivos.join('. ')}.`, diagnostico: '', itens: [], fotos: [],
    historico: [{ data: agora, texto: 'OS aberta pela frota' }], empresaId: cli?.empresaId,
  }
  st.salvar('ordens', os)
  return os.id
}
