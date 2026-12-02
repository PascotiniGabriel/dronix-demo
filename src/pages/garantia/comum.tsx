import { Check } from 'lucide-react'
import { Selo, cx, type CorSelo } from '@/components/ui'
import { statusDocumento } from '@/lib/campo'
import { dataCurta } from '@/lib/format'
import type { EtapaGarantia, FotoOS, Equipamento } from '@/types'

export const ETAPAS: { id: EtapaGarantia; rotulo: string; cor: CorSelo }[] = [
  { id: 'aberto', rotulo: 'Aberto', cor: 'neutro' },
  { id: 'enviado', rotulo: 'Enviado ao fabricante', cor: 'azul' },
  { id: 'analise', rotulo: 'Em análise', cor: 'azul' },
  { id: 'aprovado', rotulo: 'Aprovado', cor: 'verde' },
  { id: 'peca_recebida', rotulo: 'Peça recebida', cor: 'verde' },
  { id: 'devolvido', rotulo: 'Devolvido ao cliente', cor: 'verde' },
  { id: 'negado', rotulo: 'Negado', cor: 'vermelho' },
]
export const etapa = (id: EtapaGarantia) => ETAPAS.find((e) => e.id === id)!
export const FLUXO: EtapaGarantia[] = ['aberto', 'enviado', 'analise', 'aprovado', 'peca_recebida', 'devolvido']
export const encerrado = (s: EtapaGarantia) => s === 'devolvido' || s === 'negado'

export const CHECKLIST_PADRAO = [
  'Conferir nota fiscal e prazo de garantia',
  'Fotos do defeito e do número de série',
  'Teste de bancada para confirmar a falha',
  'Abrir protocolo no fabricante',
  'Despachar o item para análise',
  'Receber a peça ou o parecer',
]

export function SeloEtapa({ status }: { status: EtapaGarantia }) {
  const e = etapa(status)
  return <Selo cor={e.cor}>{e.rotulo}</Selo>
}

/** "Em garantia até dd/mm/aaaa (faltam N dias)" ou "Garantia vencida". */
export function TextoGarantia({ eq }: { eq: Pick<Equipamento, 'garantiaAte'> }) {
  if (!eq.garantiaAte) return <Selo>Sem garantia registrada</Selo>
  const { dias } = statusDocumento(eq.garantiaAte)
  if (dias < 0) return <Selo cor="vermelho">Garantia vencida em {dataCurta(eq.garantiaAte)}</Selo>
  return <Selo cor={dias <= 30 ? 'ambar' : 'verde'}>Em garantia até {dataCurta(eq.garantiaAte)} (faltam {dias} {dias === 1 ? 'dia' : 'dias'})</Selo>
}

/** Miniaturas das fotos das OS do equipamento; toque para marcar/desmarcar. */
export function SeletorFotos({ fotosOS, marcadas, aoAlternar }: { fotosOS: FotoOS[]; marcadas: string[]; aoAlternar: (f: FotoOS) => void }) {
  if (!fotosOS.length) return <p className="text-sm text-mata-suave">Este drone não tem fotos em ordens de serviço.</p>
  return (
    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {fotosOS.map((f) => {
        const on = marcadas.includes(f.id)
        return (
          <li key={f.id}>
            <button
              type="button" onClick={() => aoAlternar(f)} aria-pressed={on} title={f.legenda}
              className={cx('relative block w-full overflow-hidden rounded-campo border-2', on ? 'border-lavoura' : 'border-linha')}
            >
              <img src={f.url} alt={f.legenda} className="aspect-[4/3] w-full object-cover" />
              {on && <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-lavoura text-white"><Check size={14} /></span>}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
