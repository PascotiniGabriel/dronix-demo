import { useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Button, EstadoVazio, Input, Painel, Selo } from '@/components/ui'
import { useStore } from '@/store'
import { useFiltroEmpresa } from '@/lib/empresas'
import { baixarArquivo, csvRelatorioMapa, prazoMapa, relatorioMapa } from '@/lib/campo'
import { dataCurta, numero } from '@/lib/format'

const DIA = 86_400_000

export default function RelatorioMapa() {
  const todas = useStore((s) => s.aplicacoes)
  const { filtrar } = useFiltroEmpresa()
  const hoje = new Date()
  const [mesTxt, setMesTxt] = useState(`${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`)
  const [ano, mes] = mesTxt.split('-').map(Number)
  const mesData = useMemo(() => new Date(ano || hoje.getFullYear(), (mes || 1) - 1, 1), [ano, mes]) // eslint-disable-line react-hooks/exhaustive-deps
  const linhas = useMemo(() => relatorioMapa(filtrar(todas), mesData), [todas, filtrar, mesData])
  const total = useMemo(() => {
    const volumeL = linhas.reduce((s, l) => s + l.volumeL, 0)
    const areaHa = linhas.reduce((s, l) => s + l.areaHa, 0)
    return { volumeL, areaHa, dose: areaHa ? volumeL / areaHa : 0 }
  }, [linhas])

  const prazo = prazoMapa(mesData)
  const dias = Math.round((prazo.getTime() - hoje.getTime()) / DIA)
  const selo = dias < 0
    ? <Selo cor="vermelho">Atrasado há {-dias} {-dias === 1 ? 'dia' : 'dias'}</Selo>
    : dias <= 7 ? <Selo cor="ambar">Vence em {dias} {dias === 1 ? 'dia' : 'dias'}</Selo>
    : <Selo cor="verde">No prazo</Selo>
  const rotuloMes = mesData.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-4">
      <div className="nao-imprimir flex flex-wrap items-end justify-between gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Mês de referência
          <Input type="month" value={mesTxt} onChange={(e) => e.target.value && setMesTxt(e.target.value)} className="w-48" />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variante="secundario" icone={<Download size={16} />} disabled={!linhas.length}
            onClick={() => baixarArquivo(`relatorio-mapa-${mesTxt}.csv`, csvRelatorioMapa(linhas))}>Exportar CSV</Button>
          <Button icone={<Printer size={16} />} onClick={() => window.print()}>Imprimir</Button>
        </div>
      </div>

      <Painel className="folha-impressao" titulo={`Relatório de aplicações, ${rotuloMes}`}>
        <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-mata-suave">
          <span>Relatório mensal conforme a Portaria MAPA 298/2021: entregar até o dia 15 do mês seguinte (prazo: {dataCurta(prazo.toISOString())})</span>
          <span className="nao-imprimir">{selo}</span>
        </p>
        {linhas.length === 0 ? (
          <EstadoVazio titulo="Nenhuma aplicação concluída neste mês" texto="Conclua operações para que entrem no relatório." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-linha text-left text-xs text-mata-suave">
                  <th className="px-2 py-2 font-medium">Município/UF</th><th className="px-2 py-2 font-medium">Produto</th>
                  <th className="px-2 py-2 font-medium">Registro</th>
                  <th className="px-2 py-2 text-right font-medium">Volume (L)</th><th className="px-2 py-2 text-right font-medium">Área (ha)</th>
                  <th className="px-2 py-2 text-right font-medium">Dose média (L/ha)</th>
                </tr>
              </thead>
              <tbody>
                {linhas.map((l) => (
                  <tr key={[l.municipio, l.uf, l.produto, l.registroMapa].join('|')} className="border-b border-linha">
                    <td className="px-2 py-2">{l.municipio}/{l.uf}</td><td className="px-2 py-2">{l.produto}</td><td className="px-2 py-2">{l.registroMapa}</td>
                    <td className="num px-2 py-2 text-right">{numero(l.volumeL, 2)}</td><td className="num px-2 py-2 text-right">{numero(l.areaHa, 2)}</td>
                    <td className="num px-2 py-2 text-right">{numero(l.doseMediaLHa, 3)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-semibold">
                  <td className="px-2 py-2" colSpan={3}>Totais</td>
                  <td className="num px-2 py-2 text-right">{numero(total.volumeL, 2)}</td><td className="num px-2 py-2 text-right">{numero(total.areaHa, 2)}</td>
                  <td className="num px-2 py-2 text-right">{numero(total.dose, 3)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Painel>
    </div>
  )
}
