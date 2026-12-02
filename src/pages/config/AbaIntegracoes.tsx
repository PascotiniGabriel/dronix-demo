import { Download, Plug, PlugZap } from 'lucide-react'
import { Button, Painel, Selo, toast } from '@/components/ui'
import { useStore } from '@/store'
import { baixarArquivo } from '@/lib/campo'
import { dataCurta } from '@/lib/format'
import type { Dados, Integracao } from '@/types'

type Id = Integracao['id']
type Tipo = 'clientes' | 'produtos' | 'notas' | 'contas'

const SISTEMAS: { id: Id; nome: string; texto: string }[] = [
  { id: 'bling', nome: 'Bling', texto: 'Exporte cadastros, notas e contas no formato de importação.' },
  { id: 'omie', nome: 'Omie', texto: 'Exporte cadastros, notas e contas no formato de importação.' },
  { id: 'tiny', nome: 'Tiny', texto: 'Exporte cadastros, notas e contas no formato de importação.' },
  { id: 'contabilidade', nome: 'Contabilidade', texto: 'Pacote com notas fiscais e contas para o escritório contábil.' },
]

// Nomes de coluna por sistema (ligeiramente diferentes, como em cada importador).
const COLUNAS: Record<Id, Record<Tipo, string[]>> = {
  bling: {
    clientes: ['Nome', 'Fantasia', 'CPF/CNPJ', 'IE', 'Endereço', 'CEP', 'Cidade', 'UF', 'Fone', 'E-mail'],
    produtos: ['Código', 'Descrição', 'Unidade', 'Preço', 'Preço de custo', 'Estoque', 'Estoque mínimo', 'Localização'],
    notas: ['Número', 'Série', 'Tipo', 'Data de emissão', 'Natureza da operação', 'Valor total', 'Situação', 'Chave de acesso'],
    contas: ['Tipo', 'Histórico', 'Categoria', 'Vencimento', 'Valor', 'Data de pagamento', 'Forma de pagamento'],
  },
  omie: {
    clientes: ['Razão social', 'Nome fantasia', 'CNPJ/CPF', 'Inscrição estadual', 'Logradouro', 'CEP', 'Município', 'Estado', 'Telefone', 'E-mail'],
    produtos: ['Código do produto', 'Descrição do produto', 'Unidade', 'Valor unitário', 'Custo', 'Quantidade em estoque', 'Estoque mínimo', 'Local'],
    notas: ['Nº da nota', 'Série', 'Operação', 'Emissão', 'Natureza', 'Valor da nota', 'Status', 'Chave NF-e'],
    contas: ['Operação', 'Descrição', 'Categoria', 'Data de vencimento', 'Valor do documento', 'Data de baixa', 'Meio de pagamento'],
  },
  tiny: {
    clientes: ['Nome', 'Nome fantasia', 'CNPJ/CPF', 'IE', 'Endereço', 'CEP', 'Cidade', 'UF', 'Telefone', 'Email'],
    produtos: ['SKU', 'Nome do produto', 'Unidade', 'Preço de venda', 'Preço de custo', 'Saldo em estoque', 'Estoque mínimo', 'Localização'],
    notas: ['Número', 'Série', 'Tipo de nota', 'Data', 'Natureza da operação', 'Valor', 'Situação', 'Chave'],
    contas: ['Tipo da conta', 'Histórico', 'Categoria', 'Vencimento', 'Valor', 'Data da liquidação', 'Forma de recebimento/pagamento'],
  },
  contabilidade: {
    clientes: ['Nome', 'Tipo', 'CPF/CNPJ', 'Cidade', 'UF'],
    produtos: ['Código', 'Descrição', 'Quantidade', 'Custo unitário', 'Valor em estoque'],
    notas: ['Número', 'Série', 'Modelo', 'Tipo', 'Data', 'Natureza', 'Valor', 'Situação', 'Chave'],
    contas: ['Tipo', 'Descrição', 'Categoria', 'Vencimento', 'Valor', 'Pagamento'],
  },
}

type Cel = string | number | undefined
const dec = (n: number) => n.toFixed(2).replace('.', ',')
const cel = (t: Cel) => { const s = String(t ?? ''); return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
const dia = (iso?: string) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '')
const csv = (cab: string[], linhas: Cel[][]) => [cab, ...linhas].map((l) => l.map(cel).join(';')).join('\r\n')

function linhasDe(tipo: Tipo, id: Id, d: Dados): Cel[][] {
  const bruto = id === 'contabilidade'
  switch (tipo) {
    case 'clientes':
      return d.clientes.map((c) => bruto ? [c.nome, c.tipo, c.documento, c.cidade, c.uf] : [c.nome, c.nome, c.documento, c.ie, c.endereco, c.cep, c.cidade, c.uf, c.fone, c.email])
    case 'produtos':
      return d.produtos.map((p) => bruto ? [p.sku, p.nome, p.estoque, dec(p.custo), dec(p.custo * p.estoque)] : [p.sku, p.nome, 'UN', dec(p.preco), dec(p.custo), p.estoque, p.estoqueMinimo, p.localizacao])
    case 'notas':
      return d.notas.map((n) => bruto
        ? [n.numero, n.serie, n.modelo, n.tipo === 'saida' ? 'Saída' : 'Entrada', dia(n.data), n.natureza, dec(n.valor), n.status, n.chave]
        : [n.numero, n.serie, n.tipo === 'saida' ? 'Saída' : 'Entrada', dia(n.data), n.natureza, dec(n.valor), n.status, n.chave])
    case 'contas':
      return d.lancamentos.map((l) => [l.tipo === 'receber' ? 'A receber' : 'A pagar', l.descricao, l.categoria, dia(l.vencimento), dec(l.valor), dia(l.pagoEm), l.forma])
  }
}

const NOME_ARQ: Record<Tipo, string> = { clientes: 'clientes', produtos: 'produtos', notas: 'notas-fiscais', contas: 'contas' }
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function xmlNotas(d: Dados): string {
  const itens = d.notas.map((n) => [
    '  <nota>',
    `    <numero>${n.numero}</numero>`, `    <serie>${esc(n.serie)}</serie>`, `    <tipo>${n.tipo}</tipo>`,
    `    <emissao>${n.data.slice(0, 10)}</emissao>`, `    <natureza>${esc(n.natureza)}</natureza>`,
    `    <valor>${n.valor.toFixed(2)}</valor>`, `    <chave>${esc(n.chave)}</chave>`,
    ...n.itens.map((i) => `    <item descricao="${esc(i.descricao)}" ncm="${esc(i.ncm)}" quantidade="${i.quantidade}" valorUnitario="${i.valorUnit.toFixed(2)}" />`),
    '  </nota>',
  ].join('\n'))
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!-- Arquivo de exemplo da demonstração, dados fictícios -->\n<notas>\n${itens.join('\n')}\n</notas>\n`
}

export function AbaIntegracoes() {
  const integracoes = useStore((s) => s.integracoes)
  const salvar = useStore((s) => s.salvar)
  const dados = useStore((s) => s)
  const atual = (id: Id): Integracao => integracoes.find((i) => i.id === id) ?? { id, conectada: false }

  function alternar(id: Id, nome: string) {
    const i = atual(id)
    salvar('integracoes', { ...i, conectada: !i.conectada })
    toast.sucesso(i.conectada ? `${nome} desconectado` : `${nome} conectado (conexão simulada na demonstração)`)
  }
  function marcar(id: Id) { salvar('integracoes', { ...atual(id), ultimaExportacaoEm: new Date().toISOString() }) }

  function exportar(id: Id, nome: string, tipo: Tipo) {
    baixarArquivo(`${id}-${NOME_ARQ[tipo]}.csv`, csv(COLUNAS[id][tipo], linhasDe(tipo, id, dados)))
    marcar(id)
    toast.sucesso(`${nome}: arquivo de ${NOME_ARQ[tipo].replace('-', ' ')} gerado`)
  }
  function exportarXml(id: Id, nome: string) {
    baixarArquivo(`${id}-notas-fiscais.xml`, xmlNotas(dados), 'application/xml;charset=utf-8')
    marcar(id); toast.sucesso(`${nome}: XML de exemplo gerado`)
  }
  function pacote(id: Id, nome: string) {
    baixarArquivo(`${id}-notas-fiscais.csv`, csv(COLUNAS[id].notas, linhasDe('notas', id, dados)))
    baixarArquivo(`${id}-contas.csv`, csv(COLUNAS[id].contas, linhasDe('contas', id, dados)))
    baixarArquivo(`${id}-notas-fiscais.xml`, xmlNotas(dados), 'application/xml;charset=utf-8')
    marcar(id); toast.sucesso(`${nome}: pacote com notas e contas gerado`)
  }

  return (
    <div className="space-y-4">
      <Painel titulo="Traga seus dados e mande tudo para a contabilidade">
        <p className="text-sm text-mata-suave">Importe clientes, produtos e notas do sistema antigo e exporte para a contabilidade. Na demonstração a conexão é simulada e os arquivos são gerados com dados fictícios.</p>
      </Painel>
      {SISTEMAS.map((s) => {
        const i = atual(s.id)
        const contab = s.id === 'contabilidade'
        return (
          <Painel key={s.id} titulo={s.nome} acoes={<Selo cor={i.conectada ? 'verde' : 'neutro'}>{i.conectada ? 'Conectado (simulado)' : 'Não conectado'}</Selo>}>
            <p className="text-sm text-mata-suave">{s.texto}</p>
            {i.ultimaExportacaoEm && <p className="mt-1 text-xs text-mata-suave">Última exportação em {dataCurta(i.ultimaExportacaoEm)}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variante={i.conectada ? 'secundario' : 'primario'} onClick={() => alternar(s.id, s.nome)}>
                {i.conectada ? <PlugZap size={16} aria-hidden /> : <Plug size={16} aria-hidden />}{i.conectada ? 'Desconectar' : 'Conectar'}
              </Button>
              {contab ? (
                <Button variante="secundario" onClick={() => pacote(s.id, s.nome)}><Download size={16} aria-hidden />Gerar pacote (notas e contas)</Button>
              ) : (
                <>
                  <Button variante="secundario" onClick={() => exportar(s.id, s.nome, 'clientes')}><Download size={16} aria-hidden />Clientes (CSV)</Button>
                  <Button variante="secundario" onClick={() => exportar(s.id, s.nome, 'produtos')}><Download size={16} aria-hidden />Produtos (CSV)</Button>
                  <Button variante="secundario" onClick={() => exportar(s.id, s.nome, 'notas')}><Download size={16} aria-hidden />Notas fiscais (CSV)</Button>
                  <Button variante="secundario" onClick={() => exportarXml(s.id, s.nome)}><Download size={16} aria-hidden />Notas fiscais (XML)</Button>
                  <Button variante="secundario" onClick={() => exportar(s.id, s.nome, 'contas')}><Download size={16} aria-hidden />Contas a pagar e receber (CSV)</Button>
                </>
              )}
            </div>
          </Painel>
        )
      })}
    </div>
  )
}
