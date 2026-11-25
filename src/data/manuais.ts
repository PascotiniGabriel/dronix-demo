/** Base de manuais do agente de suporte. Texto genérico, conforme o manual do equipamento (sem afirmar especificação oficial). */
export interface TrechoManual {
  id: string
  /** ids de ModeloDrone (ex.: 't40'), por marca e modelo. */
  modelos: string[]
  tema: string
  palavras: string[]
  titulo: string
  passos: string[]
  fonte: string
}

const DJI = ['t20p', 't25', 't30', 't40', 't50', 't55', 't70p', 't100']
const XAG = ['xp60', 'xp100', 'xp150']
const EAV = ['e30x', 'ej70']
const TODOS = [...DJI, ...XAG, ...EAV, 'fp300', 'outro20']

export const MANUAIS: TrechoManual[] = [
  {
    id: 'man-gota-fungicida', modelos: TODOS, tema: 'tamanho de gota',
    palavras: ['gota', 'fungicida', 'tamanho', 'deriva', 'bico', 'pressão', 'vazão'],
    titulo: 'Tamanho de gota para fungicida',
    passos: ['O tamanho da gota depende do bico, da pressão e da vazão: mais vazão e bico centrífugo mais rápido geram gotas menores.', 'Para fungicida, conforme o manual do equipamento, use gota fina a média para cobrir bem a folha.', 'Com vento forte, suba um nível de tamanho para reduzir a deriva.', 'Confira a vazão por hectare antes de decolar.'],
    fonte: 'Manual do fabricante, cap. 6',
  },
  {
    id: 'man-gota-inseticida', modelos: TODOS, tema: 'tamanho de gota',
    palavras: ['gota', 'inseticida', 'tamanho', 'praga', 'vazão'],
    titulo: 'Tamanho de gota para inseticida',
    passos: ['Para inseticida, use gota média: equilibra cobertura e resistência à deriva.', 'Em cultura densa, aumente a vazão por hectare em vez de reduzir o tamanho da gota.', 'Evite aplicar nas horas mais quentes do dia.'],
    fonte: 'Manual do fabricante, cap. 6',
  },
  {
    id: 'man-gota-herbicida', modelos: TODOS, tema: 'tamanho de gota',
    palavras: ['gota', 'herbicida', 'tamanho', 'deriva', 'dessecação'],
    titulo: 'Tamanho de gota para herbicida',
    passos: ['Para herbicida, prefira gota média a grossa para evitar deriva sobre culturas vizinhas.', 'Mantenha a altura de voo recomendada no manual e velocidade constante.', 'Não aplique com vento acima do limite indicado no rótulo do produto.'],
    fonte: 'Manual do fabricante, cap. 6',
  },
  {
    id: 'man-balanca', modelos: TODOS, tema: 'calibração de balança',
    palavras: ['balança', 'célula de carga', 'peso', 'calibrar', 'tanque', 'leitura'],
    titulo: 'Calibrar a balança (célula de carga)',
    passos: ['Esvazie o tanque e pouse o drone em piso plano.', 'No aplicativo, abra Pulverização e toque em Calibrar balança.', 'Confirme o tanque vazio e aguarde a leitura estabilizar.', 'Adicione 10 L de água e confira se a leitura bate.'],
    fonte: 'Manual do fabricante, cap. 8',
  },
  {
    id: 'man-fluxometro', modelos: TODOS, tema: 'calibração de fluxômetro',
    palavras: ['fluxômetro', 'fluxo', 'vazão', 'calibrar', 'bomba', 'erro'],
    titulo: 'Calibrar o fluxômetro',
    passos: ['Encha o tanque com água limpa, sem calda.', 'Entre em Pulverização e toque em Calibrar fluxômetro.', 'Aguarde o fim da vazão sem desligar a bomba.', 'Se der erro, limpe o filtro do tanque e repita. Persistindo, procure a assistência.'],
    fonte: 'Manual do fabricante, cap. 7',
  },
  {
    id: 'man-contatos', modelos: TODOS, tema: 'mau contato na placa',
    palavras: ['contato', 'placa', 'mau contato', 'radar some', 'falha intermitente', 'cabo', 'conector'],
    titulo: 'Limpar os contatos da placa',
    passos: ['Desligue o drone e retire a bateria.', 'Desconecte o cabo do componente com problema.', 'Passe limpa contato nos terminais e deixe secar por completo.', 'Reconecte com firmeza e ligue para testar.'],
    fonte: 'Manual do fabricante, cap. 11',
  },
  {
    id: 'man-bussola', modelos: TODOS, tema: 'bússola',
    palavras: ['bússola', 'erro de bússola', 'calibrar', 'interferência', 'magnético', 'decolagem'],
    titulo: 'Calibrar a bússola',
    passos: ['Afaste-se de metais, cercas, fios e veículos.', 'No aplicativo, abra Estado da aeronave e toque em Calibrar bússola.', 'Gire o drone na horizontal e depois na vertical, conforme a tela indica.', 'Se o erro voltar, mude de local e repita.'],
    fonte: 'Manual do fabricante, cap. 9',
  },
  {
    id: 'man-rtk', modelos: TODOS, tema: 'RTK sem sinal',
    palavras: ['rtk', 'sem sinal', 'posicionamento', 'base', 'gnss', 'satélite'],
    titulo: 'RTK sem sinal ou sem fixar',
    passos: ['Instale a base em local aberto, longe de árvores e construções.', 'Confira se a base e o drone usam o mesmo canal e a mesma rede.', 'Aguarde a base fixar antes de ligar o drone.', 'Se a fixação não vier, reinicie a base e o drone, nessa ordem.'],
    fonte: 'Manual do RTK, cap. 3',
  },
  {
    id: 'man-bateria', modelos: TODOS, tema: 'bateria não carrega',
    palavras: ['bateria', 'carrega', 'carregador', 'não carrega', 'luz', 'temperatura'],
    titulo: 'Bateria não carrega',
    passos: ['Deixe a bateria esfriar por pelo menos 30 minutos antes de carregar.', 'Confira o encaixe dos conectores e se o carregador está bem ligado.', 'Teste outro cabo de energia e outra tomada.', 'Bateria inchada ou com cheiro: não use e procure a assistência.'],
    fonte: 'Manual do fabricante, cap. 12',
  },
  {
    id: 'man-xag-partida', modelos: XAG, tema: 'partida do motor',
    palavras: ['xag', 'partida', 'motor', 'não liga', 'p100', 'p150', 'p60'],
    titulo: 'XAG: drone não arma ou motor não parte',
    passos: ['Confira se a bateria está bem encaixada e com carga suficiente.', 'Verifique se não há aviso no aplicativo do controle e atualize o que ele pedir.', 'Desligue, espere 30 segundos e ligue de novo com o drone em piso plano.', 'Se o motor continuar sem partir, não force: chame a equipe técnica.'],
    fonte: 'Manual XAG, cap. 5',
  },
  {
    id: 'man-xag-bico', modelos: XAG, tema: 'bico entupido',
    palavras: ['xag', 'bico', 'entupido', 'entupindo', 'limpeza', 'p100', 'p150', 'p60', 'calda'],
    titulo: 'XAG: bico entupindo ou vazão irregular',
    passos: ['Esvazie o tanque e enxágue com água limpa.', 'Passe água pelo sistema por alguns minutos para limpar bomba, mangueiras e bicos.', 'Desmonte e lave os bicos e o filtro.', 'Deixe secar à sombra antes de guardar e lave o sistema ao fim de cada dia de aplicação.'],
    fonte: 'Manual XAG, cap. 7',
  },
  {
    id: 'man-xag-bateria', modelos: XAG, tema: 'bateria carrega devagar',
    palavras: ['xag', 'bateria', 'carregador', 'carrega devagar', 'p100', 'p150', 'p60'],
    titulo: 'XAG: bateria carregando devagar',
    passos: ['Deixe a bateria esfriar antes de carregar.', 'Confira os conectores da bateria e do carregador.', 'Teste outro cabo de energia e outra tomada.', 'Se a demora continuar, leve a bateria à assistência para avaliar.'],
    fonte: 'Manual XAG, cap. 12',
  },
  {
    id: 'man-xag-radar', modelos: XAG, tema: 'radar de obstáculos',
    palavras: ['xag', 'radar', 'obstáculo', 'falha', 'sensor', 'p100', 'p150'],
    titulo: 'XAG: radar com falha intermitente',
    passos: ['Desligue o drone e retire a bateria.', 'Limpe a lente e a superfície do radar com pano macio.', 'Confira o cabo e o conector do radar.', 'Se a falha continuar, abra um chamado: o módulo pode precisar de troca.'],
    fonte: 'Manual XAG, cap. 11',
  },
  {
    id: 'man-ea-bateria', modelos: EAV, tema: 'bateria',
    palavras: ['eavision', 'ea-30x', 'j70', 'bateria', 'carregador', 'carrega'],
    titulo: 'EAVision: bateria não carrega ou esquenta',
    passos: ['Deixe a bateria esfriar antes de carregar.', 'Confira o encaixe e os conectores do carregador.', 'Teste outra tomada e outro cabo.', 'Bateria inchada ou com cheiro: não use e procure a assistência.'],
    fonte: 'Manual EAVision, cap. 8',
  },
  {
    id: 'man-tx-bomba', modelos: ['fp300'], tema: 'bomba sem vazão',
    palavras: ['topxgun', 'fp300', 'bomba', 'vazão', 'não pulveriza', 'filtro'],
    titulo: 'TopXGun: bomba sem vazão',
    passos: ['Esvazie o tanque e limpe o filtro da calda.', 'Confira se as mangueiras estão sem dobras.', 'Teste com água limpa e veja se a bomba responde no aplicativo.', 'Se continuar sem vazão, abra um chamado.'],
    fonte: 'Manual TopXGun, cap. 6',
  },
  {
    id: 'man-ea-bomba', modelos: EAV, tema: 'bomba sem vazão',
    palavras: ['eavision', 'ea-30x', 'j70', 'bomba', 'vazão', 'não pulveriza', 'entupido'],
    titulo: 'EAVision: bomba sem vazão',
    passos: ['Esvazie o tanque e limpe o filtro da calda.', 'Confira se as mangueiras estão sem dobras e bem encaixadas.', 'Teste com água limpa e confira se a bomba responde no aplicativo.', 'Se continuar sem vazão, a bomba pode precisar de troca: abra um chamado.'],
    fonte: 'Manual EAVision, cap. 7',
  },
  {
    id: 'man-tx-bussola', modelos: ['fp300'], tema: 'bússola',
    palavras: ['topxgun', 'fp300', 'bússola', 'compass', 'calibrar', 'interferência'],
    titulo: 'TopXGun: calibrar a bússola',
    passos: ['Afaste-se de metais, cercas, fios e veículos.', 'No aplicativo, abra a calibração de bússola e siga a animação da tela.', 'Gire o drone como indicado e aguarde a confirmação.', 'Se o erro voltar, troque de local e repita antes de pedir ajuda.'],
    fonte: 'Manual TopXGun, cap. 4',
  },
  {
    id: 'man-gen-limpeza', modelos: ['outro20'], tema: 'limpeza após o uso',
    palavras: ['limpeza', 'lavar', 'bico', 'tanque', 'depois do uso', 'manutenção'],
    titulo: 'Limpeza do sistema de pulverização após o uso',
    passos: ['Esvazie o tanque e enxágue com água limpa.', 'Passe água pelo sistema por alguns minutos para limpar bomba, mangueiras e bicos.', 'Desmonte e lave os bicos e o filtro.', 'Deixe secar à sombra antes de guardar.'],
    fonte: 'Orientação geral de manutenção',
  },
]
