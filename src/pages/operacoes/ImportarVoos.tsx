import { useMemo, useRef, useState } from 'react'
import { Download, Play, Upload } from 'lucide-react'
import { Button, Painel, Selo, Tabela, type Coluna } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { baixarArquivo } from '@/lib/campo'
import { dataCurta, numero } from '@/lib/format'
import type { Voo } from '@/types'
import { LinkFrota } from './comum'

const CABECALHO = 'data;serial;piloto;duracao_min;area_ha;bateria_serial;produto'
const PRODUTOS = ['Fungicida Triazol 250 EC', 'Inseticida Piretroide 100 CE', 'Herbicida Glifosato 480 SL', 'Fungicida Estrobilurina 200 SC']

interface LinhaImport {
  n: number; data: string; serial: string; piloto: string; duracaoMin: number; areaHa: number; bateria: string; produto: string
  erro?: string; equipamentoId?: string; pilotoId?: string; bateriaId?: string
}

const iso = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString().slice(0, 10)
const toNum = (t: string) => Number((t ?? '').replace(',', '.'))

export default function ImportarVoos() {
  const equipamentos = useStore((s) => s.equipamentos)
  const pilotos = useStore((s) => s.pilotos)
  const baterias = useStore((s) => s.baterias)
  const voos = useStore((s) => s.voos)
  const modelos = useStore((s) => s.modelos)
  const salvar = useStore((s) => s.salvar)
  const arquivo = useRef<HTMLInputElement>(null)
  const [texto, setTexto] = useState('')
  const [nomeArq, setNomeArq] = useState('')
  const [resultado, setResultado] = useState<{ qtd: number; ha: number } | null>(null)

  function exemplo(): string {
    const linhas = Array.from({ length: 8 }, (_, i) => {
      const e = equipamentos[(i * 2) % Math.max(equipamentos.length, 1)]
      if (!e) return ''
      const bat = baterias.find((b) => b.equipamentoId === e.id)
      const piloto = pilotos[i % Math.max(pilotos.length, 1)]
      const dur = 14 + ((i * 5) % 17)
      const ha = Math.round((dur * 0.32 + i * 0.4) * 10) / 10
      return [iso(i + 1), e.serial, piloto?.nome ?? '', dur, String(ha).replace('.', ','), bat?.serial ?? '', PRODUTOS[i % PRODUTOS.length]].join(';')
    }).filter(Boolean)
    return [CABECALHO, ...linhas].join('\r\n')
  }

  const linhas = useMemo<LinhaImport[]>(() => {
    const brutas = texto.split(/\r?\n/).filter((l) => l.trim())
    if (brutas.length < 2) return []
    const sep = brutas[0].includes(';') ? ';' : ','
    return brutas.slice(1).map((l, i) => {
      const c = l.split(sep).map((x) => x.trim().replace(/^"|"$/g, ''))
      const [data = '', serial = '', piloto = '', dur = '', ha = '', bat = '', produto = ''] = c
      const eq = equipamentos.find((e) => e.serial.toLowerCase() === serial.toLowerCase())
      const pil = pilotos.find((p) => p.nome.toLowerCase() === piloto.toLowerCase())
      const b = baterias.find((x) => x.serial.toLowerCase() === bat.toLowerCase())
      let erro: string | undefined
      if (!eq) erro = `Serial ${serial || 'vazio'} não encontrado na frota`
      else if (Number.isNaN(new Date(data).getTime())) erro = 'Data inválida'
      else if (!(toNum(dur) > 0)) erro = 'Duração inválida'
      else if (!(toNum(ha) >= 0) || ha === '') erro = 'Área inválida'
      return { n: i + 2, data, serial, piloto, duracaoMin: toNum(dur), areaHa: toNum(ha), bateria: bat, produto, erro, equipamentoId: eq?.id, pilotoId: pil?.id, bateriaId: b?.id }
    })
  }, [texto, equipamentos, pilotos, baterias])

  const validas = linhas.filter((l) => !l.erro)
  const comErro = linhas.length - validas.length

  async function aoEscolher(f?: File) {
    if (!f) return
    setNomeArq(f.name); setResultado(null)
    setTexto(await f.text())
  }

  function importar() {
    let ha = 0
    const porEq = new Map<string, { min: number; ha: number }>()
    for (const l of validas) {
      const v: Voo = {
        id: novoId('voo'), equipamentoId: l.equipamentoId!, pilotoId: l.pilotoId, data: new Date(l.data).toISOString(),
        duracaoMin: l.duracaoMin, areaHa: l.areaHa, bateriaId: l.bateriaId, origem: 'importado',
      }
      salvar('voos', v)
      ha += l.areaHa
      const a = porEq.get(l.equipamentoId!) ?? { min: 0, ha: 0 }
      porEq.set(l.equipamentoId!, { min: a.min + l.duracaoMin, ha: a.ha + l.areaHa })
    }
    for (const [id, t] of porEq) {
      const e = equipamentos.find((x) => x.id === id)
      if (e) salvar('equipamentos', { ...e, horasVoo: Math.round((e.horasVoo + t.min / 60) * 10) / 10, hectares: Math.round((e.hectares + t.ha) * 10) / 10 })
    }
    setResultado({ qtd: validas.length, ha: Math.round(ha * 10) / 10 })
    setTexto(''); setNomeArq('')
    if (arquivo.current) arquivo.current.value = ''
  }

  const ultimos = useMemo(() => voos.filter((v) => v.origem === 'importado').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 10), [voos])
  const colunasUltimos: Coluna<Voo>[] = [
    { id: 'data', titulo: 'Data', principal: true, render: (v) => <span className="num">{dataCurta(v.data)}</span> },
    { id: 'drone', titulo: 'Drone', render: (v) => {
      const e = equipamentos.find((x) => x.id === v.equipamentoId)
      return e ? `${modelos.find((m) => m.id === e.modeloId)?.nome ?? 'Drone'} · ${e.serial}` : '-'
    } },
    { id: 'piloto', titulo: 'Piloto', render: (v) => pilotos.find((p) => p.id === v.pilotoId)?.nome ?? '-' },
    { id: 'dur', titulo: 'Duração', alinhar: 'direita', render: (v) => <span className="num">{v.duracaoMin} min</span> },
    { id: 'ha', titulo: 'Área', alinhar: 'direita', render: (v) => <span className="num">{numero(v.areaHa, 1)} ha</span> },
  ]

  const colunasPrevia: Coluna<LinhaImport>[] = [
    { id: 'n', titulo: 'Linha', principal: true, render: (l) => <span className="num">{l.n}</span> },
    { id: 'data', titulo: 'Data', render: (l) => l.data },
    { id: 'serial', titulo: 'Serial', render: (l) => <span className="font-mono text-xs">{l.serial}</span> },
    { id: 'piloto', titulo: 'Piloto', render: (l) => l.piloto || '-' },
    { id: 'dur', titulo: 'Duração', alinhar: 'direita', render: (l) => <span className="num">{l.duracaoMin} min</span> },
    { id: 'ha', titulo: 'Área', alinhar: 'direita', render: (l) => <span className="num">{numero(l.areaHa || 0, 1)} ha</span> },
    { id: 'st', titulo: 'Situação', render: (l) => (l.erro ? <Selo cor="vermelho">{l.erro}</Selo> : <Selo cor="verde">Pronta</Selo>) },
  ]

  return (
    <div className="space-y-4">
      <Painel titulo="Importar registro de voo">
        <p className="text-sm text-mata-suave">Importe o registro de voo exportado do app do fabricante</p>
        <p className="mt-1 text-xs text-mata-suave">Arquivo CSV com colunas {CABECALHO}, separado por ponto e vírgula ou vírgula.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variante="secundario" icone={<Download size={16} />} onClick={() => baixarArquivo('voos-exemplo.csv', exemplo())}>Baixar arquivo de exemplo</Button>
          <Button variante="secundario" icone={<Play size={16} />} onClick={() => { setTexto(exemplo()); setNomeArq('Exemplo simulado'); setResultado(null) }}>Simular importação</Button>
          <input ref={arquivo} type="file" accept=".csv,text/csv" className="hidden" onChange={(e) => aoEscolher(e.target.files?.[0])} />
          <Button icone={<Upload size={16} />} onClick={() => arquivo.current?.click()}>Escolher arquivo CSV</Button>
        </div>
      </Painel>

      {resultado && (
        <div role="status" className="rounded-painel border border-lavoura/40 bg-lavoura-claro p-4 text-sm text-lavoura-texto">
          {resultado.qtd} {resultado.qtd === 1 ? 'voo importado' : 'voos importados'}, {numero(resultado.ha, 1)} ha somados à frota. <LinkFrota>Ver frota</LinkFrota>
        </div>
      )}

      {linhas.length > 0 && (
        <Painel titulo={`Prévia${nomeArq ? ` de ${nomeArq}` : ''}`}
          acoes={<Button disabled={!validas.length} onClick={importar}>Importar {validas.length} {validas.length === 1 ? 'voo' : 'voos'}</Button>}
          semPadding>
          {comErro > 0 && <p className="border-b border-linha px-4 py-2 text-sm text-barro-texto">{comErro} {comErro === 1 ? 'linha com erro será ignorada' : 'linhas com erro serão ignoradas'}.</p>}
          <Tabela colunas={colunasPrevia} dados={linhas} chave={(l) => String(l.n)} />
        </Painel>
      )}

      <Painel titulo="Últimos voos importados" acoes={<LinkFrota>Frota</LinkFrota>} semPadding>
        <Tabela colunas={colunasUltimos} dados={ultimos} chave={(v) => v.id} vazio={<p className="p-4 text-sm text-mata-suave">Nenhum voo importado ainda.</p>} />
      </Painel>
    </div>
  )
}
