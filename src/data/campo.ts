// Seeds de campo: pilotos, aplicações, voos, baterias, garantia, documentos, preventiva e integrações. Tudo fictício, datas relativas a hoje.
import type {
  Aplicacao, Bateria, CasoGarantia, DocumentoVencimento, Integracao, ItemChecklist, PlanoPreventivo, Piloto, Voo,
} from '@/types'
import { fotoPlaceholder } from '@/lib/fotos'
import { diasAFrente, diasAtras } from './util'

export const PILOTOS: Piloto[] = [
  { id: 'pil-1', nome: 'Rafael Moura', fone: '(77) 90000-0081', certificado: 'Certificado de piloto remoto (CAAR) nº 000101' },
  { id: 'pil-2', nome: 'Camila Duarte', fone: '(77) 90000-0082', certificado: 'Certificado de piloto remoto (CAAR) nº 000102' },
  { id: 'pil-3', nome: 'Eduardo Lima', fone: '(77) 90000-0083', certificado: 'Certificado de piloto remoto (CAAR) nº 000103' },
  { id: 'pil-4', nome: 'Bruna Siqueira', fone: '(77) 90000-0084', certificado: 'Certificado de piloto remoto (CAAR) nº 000104' },
  { id: 'pil-5', nome: 'Gustavo Pires', fone: '(77) 90000-0085', certificado: 'Certificado de piloto remoto (CAAR) nº 000105' },
]

// ---------------------------------------------------------------- Aplicações

const FAZENDA: Record<string, [string, string, string]> = {
  'cli-01': ['Fazenda Santa Luzia', 'Barra da Estiva', 'BA'],
  'cli-02': ['Agropecuária Vale do Paramirim', 'Ibicoara', 'BA'],
  'cli-03': ['Cafés Serra Azul', 'Mucugê', 'BA'],
  'cli-05': ['Aerolavoura Serviços Aéreos', 'Luís Eduardo Magalhães', 'BA'],
  'cli-06': ['Fazenda Três Coxilhas', 'Cruz Alta', 'RS'],
  'cli-08': ['Cooperativa Campos do Sul', 'Júlio de Castilhos', 'RS'],
  'cli-09': ['Granja Boa Esperança', 'Tupanciretã', 'RS'],
  'cli-12': ['Agrícola Cerrado Mineiro', 'Patrocínio', 'MG'],
  'cli-13': ['Aeroagro Pulverização', 'São Gotardo', 'MG'],
}

/** Produto, classe, registro (fictício) e dose em L/ha. */
const PRODUTOS: [string, string, string, number][] = [
  ['Fungicida Triazol 250 EC', 'Fungicida', 'MAPA 0000123', 0.4],
  ['Inseticida Piretroide 100 CE', 'Inseticida', 'MAPA 0000456', 0.25],
  ['Herbicida Glifosato 480 SL', 'Herbicida', 'MAPA 0000789', 2],
  ['Fungicida Estrobilurina 200 SC', 'Fungicida', 'MAPA 0000321', 0.3],
  ['Maturador Etefom 240 SL', 'Regulador de crescimento', 'MAPA 0000987', 1.5],
]

const RT: Record<string, [string, string]> = {
  BA: ['Eng. Agr. Helena Vasconcelos', 'CREA-BA 000000/D'],
  RS: ['Eng. Agr. Paulo Menegat', 'CREA-RS 000000/D'],
  MG: ['Eng. Agr. Sônia Pacheco', 'CREA-MG 000000/D'],
}

const POLIGONOS: [number, number][][] = [
  [[12, 20], [78, 12], [90, 48], [70, 85], [18, 78]],
  [[10, 15], [88, 18], [84, 80], [14, 84]],
  [[20, 10], [60, 22], [92, 40], [80, 88], [30, 90], [8, 52]],
  [[15, 30], [45, 8], [85, 25], [90, 70], [50, 92], [12, 70]],
  [[8, 40], [40, 12], [92, 22], [78, 70], [36, 88]],
]

const ITENS_PREVOO = [
  'Bateria carregada e travada',
  'Hélices e braços sem trinca',
  'Bicos limpos e vazão calibrada',
  'Tanque com a calda preparada e identificada',
  'Área isolada e vizinhos avisados',
  'Clima conferido (vento, umidade e temperatura)',
]

const checklist = (feitos: number): ItemChecklist[] => ITENS_PREVOO.map((texto, i) => ({ texto, feito: i < feitos }))

type Status = Aplicacao['status']
// numero, cliente, talhão, área, cultura, produto, vazão L/ha, drone, piloto, dia (negativo = passado), hora, min, duração min, status, clima [°C, %, km/h], polígono
type Linha = [number, string, string, number, string, number, number, string, string, number, number, number, number, Status, [number, number, number], number]
const APS: Linha[] = [
  [1, 'cli-06', 'Coxilha Norte', 85, 'Soja', 0, 10, 'eqp-09', 'pil-1', -55, 7, 0, 280, 'concluida', [24, 72, 6], 0],
  [2, 'cli-05', 'Pivô 4', 140, 'Algodão', 1, 12, 'eqp-06', 'pil-2', -50, 6, 30, 420, 'concluida', [27, 66, 8], 1],
  [3, 'cli-03', 'Lavoura Alta', 22, 'Café', 3, 15, 'eqp-04', 'pil-3', -46, 8, 0, 90, 'concluida', [23, 74, 5], 2],
  [4, 'cli-12', 'Gleba 7', 60, 'Café', 3, 15, 'eqp-18', 'pil-4', -41, 7, 30, 200, 'concluida', [25, 68, 7], 3],
  [5, 'cli-01', 'Baixada', 48, 'Soja', 0, 10, 'eqp-02', 'pil-5', -37, 8, 0, 170, 'concluida', [26, 70, 6], 4],
  [6, 'cli-08', 'Área da cooperativa 3', 110, 'Milho', 0, 10, 'eqp-12', 'pil-1', -30, 6, 45, 330, 'concluida', [22, 78, 9], 0],
  [7, 'cli-13', 'Cana setor B', 95, 'Cana-de-açúcar', 4, 12, 'eqp-19', 'pil-3', -24, 7, 0, 300, 'concluida', [28, 62, 7], 2],
  [8, 'cli-05', 'Pivô 2', 160, 'Algodão', 2, 12, 'eqp-07', 'pil-2', -19, 6, 0, 480, 'concluida', [29, 60, 9], 1],
  [9, 'cli-09', 'Piquete sul', 72, 'Soja', 0, 10, 'eqp-14', 'pil-1', -13, 7, 30, 220, 'concluida', [21, 80, 5], 3],
  [10, 'cli-02', 'Talhão 3', 35, 'Milho', 1, 10, 'eqp-03', 'pil-5', -8, 8, 0, 130, 'concluida', [25, 71, 6], 4],
  [11, 'cli-05', 'Pivô 6', 130, 'Algodão', 2, 12, 'eqp-08', 'pil-2', 0, 7, 0, 0, 'em_andamento', [26, 67, 7], 0],
  [12, 'cli-12', 'Gleba 2', 54, 'Café', 3, 15, 'eqp-17', 'pil-4', 0, 14, 0, 180, 'agendada', [30, 58, 8], 2],
  [13, 'cli-05', 'Pivô 1', 150, 'Soja', 0, 10, 'eqp-06', 'pil-3', 1, 8, 0, 150, 'agendada', [27, 64, 7], 1],
  [14, 'cli-05', 'Pivô 3', 120, 'Soja', 0, 10, 'eqp-06', 'pil-3', 1, 9, 30, 120, 'agendada', [27, 64, 7], 3],
  [15, 'cli-01', 'Gleba da Serra', 120, 'Soja', 0, 10, 'eqp-01', 'pil-5', 5, 7, 30, 330, 'agendada', [31, 48, 14], 4],
  [16, 'cli-06', 'Coxilha Sul', 90, 'Milho', 3, 10, 'eqp-10', 'pil-1', 3, 7, 0, 280, 'agendada', [24, 70, 6], 0],
  [17, 'cli-08', 'Área da cooperativa 1', 64, 'Milho', 0, 10, 'eqp-12', 'pil-1', 0, 5, 0, 150, 'concluida', [22, 76, 6], 2],
  [18, 'cli-09', 'Piquete norte', 48, 'Soja', 0, 10, 'eqp-14', 'pil-3', 0, 5, 10, 120, 'concluida', [21, 79, 5], 3],
]

function criarAplicacoes(): Aplicacao[] {
  return APS.map(([numero, cli, talhao, areaHa, cultura, pi, vazaoLHa, equipamentoId, pilotoId, dia, h, m, dur, status, [tempC, umidadePct, ventoKmh], poli]) => {
    const [fazenda, municipio, uf] = FAZENDA[cli]
    const [produto, classe, registroMapa, doseLHa] = PRODUTOS[pi]
    const [responsavel, crea] = RT[uf]
    const inicio = dia > 0 ? diasAFrente(dia, h, m) : diasAtras(-dia, h, m)
    const fim = dur ? new Date(new Date(inicio).getTime() + dur * 60_000).toISOString() : undefined
    const doOrcamento = numero === 15
    return {
      id: `apl-${numero}`, numero, clienteId: cli, fazenda, municipio, uf, talhao, areaHa, cultura,
      produto, classe, registroMapa, doseLHa, vazaoLHa, volumeL: Math.round(areaHa * doseLHa * 100) / 100,
      equipamentoId, pilotoId, inicio, fim, status,
      clima: { tempC, umidadePct, ventoKmh },
      poligono: POLIGONOS[poli].map(([x, y]) => [x, y] as [number, number]),
      receituario: { numero: `REC-2026-${String(380 + numero).padStart(4, '0')}`, responsavel, crea },
      checklistPreVoo: checklist(status === 'concluida' || status === 'em_andamento' ? 6 : numero % 3 === 0 ? 0 : numero % 3 === 1 ? 2 : 4),
      orcamentoId: doOrcamento ? 'orc-2111' : undefined,
      origem: doOrcamento ? 'orcamento' : numero === 10 ? 'importada' : 'manual',
      observacoes: numero === 15 ? 'Aplicação vinda do orçamento 2111. Clima fora da faixa: reavaliar a janela perto da data.' : numero === 14 ? 'Mesmo drone e piloto da aplicação 13: ajustar os horários.' : undefined,
    }
  })
}

// ---------------------------------------------------------------- Baterias

// id, serial, drone, ciclos, cicloMax, saúde
const BAT: [string, string, string | undefined, number, number, number][] = [
  ['bat-1', 'BT-000101', 'eqp-01', 212, 800, 91],
  ['bat-2', 'BT-000102', 'eqp-01', 388, 800, 84],
  ['bat-3', 'BT-000103', 'eqp-02', 276, 1500, 94],
  ['bat-4', 'BT-000104', 'eqp-03', 118, 1500, 98],
  ['bat-5', 'BT-000105', 'eqp-06', 742, 800, 66],
  ['bat-6', 'BT-000106', 'eqp-06', 301, 800, 88],
  ['bat-7', 'BT-000107', 'eqp-07', 655, 800, 72],
  ['bat-8', 'BT-000108', 'eqp-08', 180, 300, 69],
  ['bat-9', 'BT-000109', 'eqp-19', 296, 300, 62],
  ['bat-10', 'BT-000110', undefined, 40, 1000, 97],
]

function criarBaterias(): Bateria[] {
  return BAT.map(([id, serial, equipamentoId, ciclos, cicloMax, saudePct]) => ({ id, serial, equipamentoId, ciclos, cicloMax, saudePct }))
}

// ---------------------------------------------------------------- Voos

// drone, piloto, dia, duração (min), área (ha): lançados à mão (treino, teste, reforço)
const VOOS_MANUAIS: [string, string, number, number, number][] = [
  ['eqp-01', 'pil-5', 44, 22, 6.5], ['eqp-02', 'pil-5', 33, 18, 5], ['eqp-04', 'pil-3', 27, 25, 7], ['eqp-06', 'pil-2', 21, 28, 9],
  ['eqp-07', 'pil-2', 16, 20, 6], ['eqp-12', 'pil-1', 11, 24, 8], ['eqp-17', 'pil-4', 9, 15, 4.5], ['eqp-18', 'pil-4', 7, 19, 5.5],
  ['eqp-03', 'pil-5', 6, 12, 3], ['eqp-14', 'pil-1', 4, 16, 5], ['eqp-19', 'pil-3', 3, 30, 10], ['eqp-08', 'pil-2', 2, 21, 7], ['eqp-09', 'pil-1', 1, 14, 4],
]

function criarVoos(aps: Aplicacao[], baterias: Bateria[]): Voo[] {
  const voos: Voo[] = []
  const bat = (eq: string, i: number) => {
    const l = baterias.filter((b) => b.equipamentoId === eq)
    return l.length ? l[i % l.length].id : undefined
  }
  let n = 0
  for (const a of aps) {
    if (a.status !== 'concluida' && a.status !== 'em_andamento') continue
    const partes = a.status === 'em_andamento' ? 1 : Math.min(4, Math.max(2, Math.ceil(a.areaHa / 45)))
    const areaParte = a.status === 'em_andamento' ? 38 : a.areaHa / partes
    const dur = Math.max(10, Math.round((areaParte / 18) * 60))
    for (let i = 0; i < partes; i++) {
      n++
      voos.push({
        id: `voo-${n}`, equipamentoId: a.equipamentoId, pilotoId: a.pilotoId,
        data: new Date(new Date(a.inicio).getTime() + i * (dur + 15) * 60_000).toISOString(),
        duracaoMin: dur, areaHa: Math.round(areaParte * 10) / 10, bateriaId: bat(a.equipamentoId, i), aplicacaoId: a.id, origem: 'importado',
      })
    }
  }
  VOOS_MANUAIS.forEach(([eq, pil, dia, duracaoMin, areaHa], i) => {
    n++
    voos.push({ id: `voo-${n}`, equipamentoId: eq, pilotoId: pil, data: diasAtras(dia, 9 + (i % 5), 15), duracaoMin, areaHa, bateriaId: bat(eq, i), origem: 'manual' })
  })
  return voos.sort((a, b) => a.data.localeCompare(b.data))
}

// ---------------------------------------------------------------- Garantia

const ck = (...t: [string, boolean][]): ItemChecklist[] => t.map(([texto, feito]) => ({ texto, feito }))
const foto = (id: string, legenda: string, fase: 'chegada' | 'dano') => ({ id, url: fotoPlaceholder(legenda, fase), legenda })

function criarGarantias(): CasoGarantia[] {
  return [
    {
      id: 'gar-1', numero: 1, equipamentoId: 'eqp-02', clienteId: 'cli-01', abertoEm: diasAtras(3), defeito: 'Motor 3 com vibração e ruído após 180 h de voo',
      status: 'aberto',
      checklist: ck(['Conferir nota fiscal e prazo de garantia', true], ['Fotos do defeito e do número de série', true], ['Teste de bancada para confirmar a falha', false], ['Abrir protocolo no fabricante', false]),
      fotos: [foto('gf-1', 'Motor 3 com folga no eixo', 'dano'), foto('gf-2', 'Etiqueta de série do drone', 'chegada')],
      linha: [{ etapa: 'aberto', data: diasAtras(3), texto: 'Caso aberto a pedido do cliente, com fotos e vídeo do ruído.' }],
    },
    {
      id: 'gar-2', numero: 2, equipamentoId: 'eqp-03', clienteId: 'cli-02', abertoEm: diasAtras(12), defeito: 'Controle remoto não pareia com a aeronave',
      status: 'enviado', protocolo: 'PROT-000412',
      checklist: ck(['Conferir nota fiscal e prazo de garantia', true], ['Fotos do defeito e do número de série', true], ['Teste de bancada para confirmar a falha', true], ['Abrir protocolo no fabricante', true], ['Despachar o item para análise', true], ['Receber a peça ou o parecer', false]),
      fotos: [foto('gf-3', 'Tela do controle sem sinal da aeronave', 'dano')],
      linha: [
        { etapa: 'aberto', data: diasAtras(12), texto: 'Caso aberto, repareamento tentado sem sucesso.' },
        { etapa: 'enviado', data: diasAtras(8), texto: 'Controle enviado ao fabricante. Protocolo PROT-000412.' },
      ],
    },
    {
      id: 'gar-3', numero: 3, equipamentoId: 'eqp-14', clienteId: 'cli-09', abertoEm: diasAtras(25), defeito: 'Sensor de fluxo da bomba sem leitura',
      status: 'aprovado', protocolo: 'PROT-000377',
      checklist: ck(['Conferir nota fiscal e prazo de garantia', true], ['Fotos do defeito e do número de série', true], ['Teste de bancada para confirmar a falha', true], ['Abrir protocolo no fabricante', true], ['Despachar o item para análise', true], ['Receber a peça ou o parecer', false], ['Instalar e testar em voo', false]),
      fotos: [foto('gf-4', 'Painel indicando vazão zero com a bomba ligada', 'dano'), foto('gf-5', 'Sensor de fluxo removido', 'dano')],
      linha: [
        { etapa: 'aberto', data: diasAtras(25), texto: 'Caso aberto pelo técnico após teste de bancada.' },
        { etapa: 'enviado', data: diasAtras(21), texto: 'Sensor enviado para análise. Protocolo PROT-000377.' },
        { etapa: 'analise', data: diasAtras(15), texto: 'Fabricante recebeu o item e iniciou a análise.' },
        { etapa: 'aprovado', data: diasAtras(6), texto: 'Garantia aprovada. Peça nova em trânsito para a revenda.' },
      ],
    },
    {
      id: 'gar-4', numero: 4, equipamentoId: 'eqp-20', clienteId: 'cli-13', abertoEm: diasAtras(52), defeito: 'Bateria inflando após carga',
      status: 'devolvido', protocolo: 'PROT-000291',
      checklist: ck(['Conferir nota fiscal e prazo de garantia', true], ['Fotos do defeito e do número de série', true], ['Teste de bancada para confirmar a falha', true], ['Abrir protocolo no fabricante', true], ['Despachar o item para análise', true], ['Receber a peça ou o parecer', true], ['Instalar e testar em voo', true]),
      fotos: [foto('gf-6', 'Bateria com a lateral estufada', 'dano')],
      linha: [
        { etapa: 'aberto', data: diasAtras(52), texto: 'Caso aberto. Bateria isolada por segurança.' },
        { etapa: 'enviado', data: diasAtras(47), texto: 'Bateria enviada ao fabricante. Protocolo PROT-000291.' },
        { etapa: 'aprovado', data: diasAtras(30), texto: 'Garantia aprovada com troca da bateria.' },
        { etapa: 'peca_recebida', data: diasAtras(18), texto: 'Bateria nova recebida na revenda.' },
        { etapa: 'devolvido', data: diasAtras(14), texto: 'Bateria nova entregue ao cliente e testada em voo.' },
      ],
    },
  ]
}

// ---------------------------------------------------------------- Documentos

// tipo, título, número, drone, piloto, validade em dias (negativo = já vencido)
const DOCS: [DocumentoVencimento['tipo'], string, string, string | undefined, string | undefined, number][] = [
  ['sipeagro', 'Registro de estabelecimento prestador de serviço (Sipeagro)', 'SIPEAGRO 000001/26', undefined, undefined, 220],
  ['ctf_ibama', 'Cadastro Técnico Federal (CTF/IBAMA)', 'CTF 0000001', undefined, undefined, 25],
  ['seguro', 'Seguro de responsabilidade civil de aeronaves remotamente pilotadas', 'APÓLICE 0000-0001', undefined, undefined, 14],
  ['anac', 'Cadastro da aeronave na ANAC', 'ANAC PR-000101', 'eqp-01', undefined, 200],
  ['anac', 'Cadastro da aeronave na ANAC', 'ANAC PR-000102', 'eqp-02', undefined, 300],
  ['sisant', 'Cadastro no SISANT', 'SISANT 000201', 'eqp-06', undefined, 9],
  ['sisant', 'Cadastro no SISANT', 'SISANT 000202', 'eqp-07', undefined, -12],
  ['decea', 'Cadastro no DECEA (SARPAS)', 'DECEA 000301', 'eqp-06', undefined, 120],
  ['decea', 'Cadastro no DECEA (SARPAS)', 'DECEA 000302', 'eqp-08', undefined, 18],
  ['certificado_piloto', 'Certificado de piloto remoto (CAAR)', 'CAAR 000101', undefined, 'pil-1', 400],
  ['certificado_piloto', 'Certificado de piloto remoto (CAAR)', 'CAAR 000102', undefined, 'pil-2', 8],
  ['certificado_piloto', 'Certificado de piloto remoto (CAAR)', 'CAAR 000103', undefined, 'pil-3', 700],
  ['certificado_piloto', 'Certificado de piloto remoto (CAAR)', 'CAAR 000104', undefined, 'pil-4', -20],
  ['certificado_piloto', 'Certificado de piloto remoto (CAAR)', 'CAAR 000105', undefined, 'pil-5', 520],
]

function criarDocumentos(): DocumentoVencimento[] {
  return DOCS.map(([tipo, titulo, numero, equipamentoId, pilotoId, dias], i) => ({
    id: `doc-${i + 1}`, tipo, titulo, numero, equipamentoId, pilotoId, validade: dias >= 0 ? diasAFrente(dias) : diasAtras(-dias),
  }))
}

// ---------------------------------------------------------------- Preventiva

function criarPlanos(): PlanoPreventivo[] {
  return [
    { id: 'pp-1', clienteId: 'cli-03', equipamentoId: 'eqp-04', cadaHoras: 100, cadaMeses: 6, ultimaRevisaoEm: diasAtras(150), ultimaRevisaoHoras: 790, valorRevisao: 1850, ativo: true, osGeradas: [] },
    { id: 'pp-2', clienteId: 'cli-05', equipamentoId: 'eqp-06', cadaHoras: 150, cadaMeses: 6, ultimaRevisaoEm: diasAtras(120), ultimaRevisaoHoras: 1200, valorRevisao: 1850, ativo: true, osGeradas: [] },
    { id: 'pp-3', clienteId: 'cli-05', equipamentoId: 'eqp-07', cadaHoras: 150, ultimaRevisaoEm: diasAtras(95), ultimaRevisaoHoras: 1050, valorRevisao: 1850, ativo: true, osGeradas: [] },
    { id: 'pp-4', clienteId: 'cli-01', equipamentoId: 'eqp-01', cadaMeses: 6, ultimaRevisaoEm: diasAtras(90), ultimaRevisaoHoras: 540, valorRevisao: 1650, ativo: true, osGeradas: [] },
    { id: 'pp-5', clienteId: 'cli-08', equipamentoId: 'eqp-12', cadaHoras: 100, ultimaRevisaoEm: diasAtras(200), ultimaRevisaoHoras: 650, valorRevisao: 1750, ativo: false, osGeradas: [] },
  ]
}

// ---------------------------------------------------------------- Integrações

function criarIntegracoes(): Integracao[] {
  return [
    { id: 'bling', conectada: true, ultimaExportacaoEm: diasAtras(2, 17, 40) },
    { id: 'omie', conectada: false },
    { id: 'tiny', conectada: false },
    { id: 'contabilidade', conectada: true, ultimaExportacaoEm: diasAtras(9, 10, 5) },
  ]
}

export function criarCampo() {
  const aplicacoes = criarAplicacoes()
  const baterias = criarBaterias()
  return {
    pilotos: PILOTOS.map((p) => ({ ...p })),
    aplicacoes,
    voos: criarVoos(aplicacoes, baterias),
    baterias,
    garantias: criarGarantias(),
    documentos: criarDocumentos(),
    planosPreventivos: criarPlanos(),
    integracoes: criarIntegracoes(),
  }
}
