import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Abas, Button, CabecalhoPagina, Painel, Tabela, type Coluna } from '@/components/ui'
import { useStore, novoId } from '@/store'
import { useFiltroEmpresa } from '@/lib/empresas'
import { alertasClima, conflitosAplicacoes } from '@/lib/campo'
import { dataHora, numero } from '@/lib/format'
import type { Aplicacao, Orcamento } from '@/types'
import { CHECKLIST_PADRAO, nomeDrone, POLIGONO_PADRAO, proximoNumeroAplicacao, ROTULO_STATUS, SeloClima, SeloConflito, SeloStatusAplicacao } from './comum'
import { FormOperacao } from './FormOperacao'
import RelatorioMapa from './RelatorioMapa'
import ImportarVoos from './ImportarVoos'

type Filtro = 'todos' | Aplicacao['status']
const FILTROS: Filtro[] = ['todos', 'agendada', 'em_andamento', 'concluida', 'cancelada']

export default function Operacoes() {
  const navegar = useNavigate()
  const todas = useStore((s) => s.aplicacoes)
  const orcamentos = useStore((s) => s.orcamentos)
  const clientes = useStore((s) => s.clientes)
  const equipamentos = useStore((s) => s.equipamentos)
  const modelos = useStore((s) => s.modelos)
  const pilotos = useStore((s) => s.pilotos)
  const salvar = useStore((s) => s.salvar)
  const { filtrar } = useFiltroEmpresa()
  const [aba, setAba] = useState('operacoes')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [form, setForm] = useState(false)

  const aplicacoes = useMemo(() => filtrar(todas), [todas, filtrar])
  const conflitos = useMemo(() => conflitosAplicacoes(aplicacoes), [aplicacoes])
  const lista = useMemo(
    () => aplicacoes.filter((a) => filtro === 'todos' || a.status === filtro).sort((a, b) => b.inicio.localeCompare(a.inicio)),
    [aplicacoes, filtro],
  )
  const contar = (f: Filtro) => (f === 'todos' ? aplicacoes.length : aplicacoes.filter((a) => a.status === f).length)

  const pendentes = useMemo(() => {
    const usados = new Set(todas.map((a) => a.orcamentoId).filter(Boolean))
    return filtrar(orcamentos).filter((o) => o.tipo === 'pulverizacao' && o.status === 'aprovado' && o.pulverizacao && !usados.has(o.id))
  }, [orcamentos, todas, filtrar])

  const cliente = (id: string) => clientes.find((c) => c.id === id)

  function converter(o: Orcamento) {
    const p = o.pulverizacao!
    const c = cliente(o.clienteId)
    const numeroNovo = proximoNumeroAplicacao(todas)
    const id = novoId('apl')
    salvar('aplicacoes', {
      id, numero: numeroNovo, empresaId: o.empresaId, clienteId: o.clienteId,
      fazenda: p.local?.descricao || c?.nome || '', municipio: c?.cidade ?? '', uf: c?.uf ?? '', talhao: 'A definir',
      areaHa: p.areaHa, cultura: p.cultura, produto: p.produto, classe: '', registroMapa: '',
      doseLHa: 1, vazaoLHa: p.vazaoLHa, volumeL: p.areaHa,
      equipamentoId: equipamentos[0]?.id ?? '', pilotoId: pilotos[0]?.id ?? '', inicio: p.data, status: 'agendada',
      clima: { tempC: 26, umidadePct: 65, ventoKmh: 6 },
      poligono: POLIGONO_PADRAO.map(([x, y]) => [x, y] as [number, number]),
      receituario: { numero: `REC-${new Date().getFullYear()}-${String(numeroNovo).padStart(4, '0')}`, responsavel: '', crea: '' },
      checklistPreVoo: CHECKLIST_PADRAO.map((texto) => ({ texto, feito: false })),
      orcamentoId: o.id, origem: 'orcamento', observacoes: `Criada do orçamento ${o.numero}. Confira dose, drone e piloto.`,
    })
    navegar(`/operacoes/${id}`)
  }

  const colunas: Coluna<Aplicacao>[] = [
    { id: 'cliente', titulo: 'Cliente e fazenda', principal: true, valor: (a) => cliente(a.clienteId)?.nome ?? '',
      render: (a) => <div><div className="font-medium">{cliente(a.clienteId)?.nome ?? '-'}</div><div className="text-xs text-mata-suave">{a.fazenda} · {a.municipio}/{a.uf}</div></div> },
    { id: 'talhao', titulo: 'Talhão', valor: (a) => a.talhao, render: (a) => a.talhao },
    { id: 'ha', titulo: 'Área', alinhar: 'direita', valor: (a) => a.areaHa, render: (a) => <span className="num">{numero(a.areaHa)} ha</span> },
    { id: 'cultura', titulo: 'Cultura', valor: (a) => a.cultura, render: (a) => a.cultura || '-' },
    { id: 'produto', titulo: 'Produto', valor: (a) => a.produto, render: (a) => a.produto },
    { id: 'drone', titulo: 'Drone e piloto',
      render: (a) => <div><div>{nomeDrone(equipamentos.find((e) => e.id === a.equipamentoId), modelos)}</div><div className="text-xs text-mata-suave">{pilotos.find((p) => p.id === a.pilotoId)?.nome ?? 'Sem piloto'}</div></div> },
    { id: 'data', titulo: 'Data e hora', valor: (a) => a.inicio, render: (a) => <span className="num">{dataHora(a.inicio)}</span> },
    { id: 'status', titulo: 'Situação', valor: (a) => a.status,
      render: (a) => (
        <div className="flex flex-wrap gap-1">
          <SeloStatusAplicacao status={a.status} />
          {a.status !== 'concluida' && a.status !== 'cancelada' && <SeloClima alertas={alertasClima(a.clima)} />}
          <SeloConflito textos={conflitos.get(a.id)} />
        </div>
      ) },
  ]

  return (
    <div>
      <CabecalhoPagina
        titulo="Operações de campo"
        descricao="Pulverizações agendadas, em andamento e concluídas."
        acoes={<Button icone={<Plus size={16} />} onClick={() => setForm(true)}>Nova operação</Button>}
      />
      <Abas className="nao-imprimir mb-4" ativa={aba} aoMudar={setAba}
        abas={[{ id: 'operacoes', rotulo: 'Operações', contagem: aplicacoes.length }, { id: 'mapa', rotulo: 'Relatório MAPA' }, { id: 'importar', rotulo: 'Importar voos' }]} />

      {aba === 'operacoes' && (
        <div className="space-y-4">
          {pendentes.length > 0 && (
            <Painel titulo="Orçamentos de pulverização aprovados sem operação">
              <ul className="divide-y divide-linha">
                {pendentes.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                    <div className="min-w-0 text-sm">
                      <Link to={`/orcamentos/${o.id}`} className="font-medium text-ceu-texto hover:underline">Orçamento {o.numero}</Link>
                      <span className="text-mata-suave"> · {cliente(o.clienteId)?.nome} · {numero(o.pulverizacao!.areaHa)} ha de {o.pulverizacao!.cultura}</span>
                    </div>
                    <Button tamanho="sm" variante="secundario" onClick={() => converter(o)}>Converter em operação</Button>
                  </li>
                ))}
              </ul>
            </Painel>
          )}
          <div className="flex flex-wrap gap-2">
            {FILTROS.map((f) => (
              <button key={f} type="button" onClick={() => setFiltro(f)} aria-pressed={filtro === f}
                className={`h-10 rounded-full border px-3 text-sm ${filtro === f ? 'border-lavoura bg-lavoura-claro text-lavoura-texto' : 'border-linha bg-papel text-mata-suave hover:text-mata'}`}>
                {f === 'todos' ? 'Todas' : ROTULO_STATUS[f]} <span className="num">{contar(f)}</span>
              </button>
            ))}
          </div>
          <Painel semPadding>
            <Tabela colunas={colunas} dados={lista} chave={(a) => a.id} aoClicar={(a) => navegar(`/operacoes/${a.id}`)}
              ordemInicial={{ coluna: 'data', direcao: 'desc' }} />
          </Painel>
        </div>
      )}
      {aba === 'mapa' && <RelatorioMapa />}
      {aba === 'importar' && <ImportarVoos />}

      <FormOperacao aberta={form} aoFechar={() => setForm(false)} aoCriar={(id) => { setForm(false); navegar(`/operacoes/${id}`) }} />
    </div>
  )
}
