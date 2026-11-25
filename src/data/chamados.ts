import type { Chamado, MensagemChamado } from '@/types'
import { diasAtras } from './util'

let seq = 0
const m = (de: MensagemChamado['de'], texto: string, dias: number, h: number, min: number, extra: Partial<MensagemChamado> = {}): MensagemChamado =>
  ({ id: `cm-${++seq}`, de, texto, hora: diasAtras(dias, h, min), ...extra })

export function criarChamados(): Chamado[] {
  seq = 0
  return [
    {
      id: 'cha-1', numero: 1, clienteId: 'cli-01', equipamentoId: 'eqp-02', assunto: 'Qual tamanho de gota usar em fungicida', status: 'ia',
      abertoEm: diasAtras(2, 8, 5), atualizadoEm: diasAtras(2, 8, 7),
      mensagens: [
        m('cliente', 'Vou aplicar fungicida na soja amanhã. Qual tamanho de gota devo usar?', 2, 8, 5),
        m('ia', 'Para fungicida, o mais comum é gota fina a média, para cobrir bem a folha. Ajuste assim:', 2, 8, 6, {
          passos: ['Abra o menu de pulverização no aplicativo do controle.', 'Escolha o tamanho de gota médio como ponto de partida.', 'Se houver vento acima de 10 km/h, aumente um nível para reduzir a deriva.', 'Confira a vazão por hectare antes de decolar.'],
          fonte: 'Manual do fabricante, cap. 6',
        }),
        m('cliente', 'Deu certo, obrigado!', 2, 8, 7),
      ],
    },
    {
      id: 'cha-2', numero: 2, clienteId: 'cli-05', equipamentoId: 'eqp-06', assunto: 'Fluxômetro não calibra', status: 'aguardando_equipe',
      abertoEm: diasAtras(0, 9, 10), atualizadoEm: diasAtras(0, 9, 24),
      mensagens: [
        m('cliente', 'O fluxômetro não calibra, dá erro no fim do processo.', 0, 9, 10),
        m('ia', 'Vamos tentar a calibração de novo, com o tanque cheio de água limpa:', 0, 9, 11, {
          passos: ['Encha o tanque com água limpa, sem calda.', 'Entre em Pulverização e toque em Calibrar fluxômetro.', 'Aguarde o fim da vazão sem desligar a bomba.', 'Se der erro de novo, limpe o filtro do tanque e repita.'],
          fonte: 'Manual XAG, cap. 7',
        }),
        m('cliente', 'Limpei o filtro e repeti. Continua dando erro.', 0, 9, 22),
        m('ia', 'Não consegui resolver pelo manual. Chamei a equipe técnica para falar com você.', 0, 9, 24),
      ],
    },
    {
      id: 'cha-3', numero: 3, clienteId: 'cli-12', equipamentoId: 'eqp-18', assunto: 'Radar some do aplicativo (mau contato na placa)', status: 'equipe', responsavel: 'Tiago Ferreira',
      abertoEm: diasAtras(1, 14, 0), atualizadoEm: diasAtras(0, 8, 40),
      mensagens: [
        m('cliente', 'O radar some do aplicativo de vez em quando e volta sozinho.', 1, 14, 0),
        m('ia', 'Pode ser mau contato na placa. Faça a limpeza dos contatos com o drone desligado:', 1, 14, 1, {
          passos: ['Desligue o drone e retire a bateria.', 'Desconecte o cabo do radar da placa.', 'Passe limpa contato nos terminais e deixe secar.', 'Reconecte com firmeza e ligue para testar.'],
          fonte: 'Manual XAG, cap. 11',
        }),
        m('cliente', 'Fiz e não resolveu.', 1, 15, 30),
        m('equipe', 'Oi, aqui é o Tiago da oficina. Pode me mandar uma foto do conector do radar?', 0, 8, 30, { autor: 'Tiago Ferreira' }),
        m('cliente', 'Mandei agora.', 0, 8, 40),
      ],
    },
    {
      id: 'cha-4', numero: 4, clienteId: 'cli-07', equipamentoId: 'eqp-11', assunto: 'Como calibrar a balança', status: 'resolvido',
      abertoEm: diasAtras(6, 10, 0), atualizadoEm: diasAtras(6, 10, 12),
      mensagens: [
        m('cliente', 'A leitura de produto no tanque está errada. Como calibro a balança?', 6, 10, 0),
        m('ia', 'Calibre a célula de carga com o tanque vazio:', 6, 10, 1, {
          passos: ['Esvazie o tanque e pouse o drone em piso plano.', 'Abra Pulverização e toque em Calibrar balança.', 'Confirme o tanque vazio e aguarde a leitura estabilizar.', 'Adicione 10 L de água e confira a leitura.'],
          fonte: 'Manual do fabricante, cap. 8',
        }),
        m('cliente', 'Calibrou, valeu.', 6, 10, 12),
      ],
    },
    {
      id: 'cha-5', numero: 5, clienteId: 'cli-04', equipamentoId: 'eqp-05', assunto: 'Bomba sem vazão no EA-30X', status: 'ia',
      abertoEm: diasAtras(3, 16, 20), atualizadoEm: diasAtras(3, 16, 24),
      mensagens: [
        m('cliente', 'O EA-30X liga a bomba mas não sai calda pelos bicos.', 3, 16, 20),
        m('ia', 'Pode ser filtro entupido ou mangueira dobrada. Vamos conferir:', 3, 16, 21, {
          passos: ['Esvazie o tanque e limpe o filtro da calda.', 'Confira se as mangueiras estão sem dobras e bem encaixadas.', 'Teste com água limpa e veja se a bomba responde no aplicativo.', 'Se continuar sem vazão, a bomba pode precisar de troca: abra um chamado.'],
          fonte: 'Manual EAVision, cap. 7',
        }),
        m('cliente', 'Limpei o filtro e voltou a pulverizar, obrigado.', 3, 16, 24),
      ],
    },
    {
      id: 'cha-6', numero: 6, clienteId: 'cli-03', equipamentoId: 'eqp-25', assunto: 'Erro de bússola no FP300', status: 'resolvido',
      abertoEm: diasAtras(5, 7, 30), atualizadoEm: diasAtras(5, 7, 40),
      mensagens: [
        m('cliente', 'O FP300 mostra erro de bússola toda vez que vou decolar.', 5, 7, 30),
        m('ia', 'Calibre a bússola longe de metais:', 5, 7, 31, {
          passos: ['Afaste-se de metais, cercas, fios e veículos.', 'No aplicativo, abra a calibração de bússola e siga a animação da tela.', 'Gire o drone como indicado e aguarde a confirmação.', 'Se o erro voltar, troque de local e repita antes de pedir ajuda.'],
          fonte: 'Manual TopXGun, cap. 4',
        }),
        m('cliente', 'Funcionou em outro lugar da fazenda.', 5, 7, 40),
      ],
    },
    {
      id: 'cha-7', numero: 7, clienteId: 'cli-09', equipamentoId: 'eqp-23', assunto: 'P150 não arma o motor', status: 'aguardando_equipe',
      abertoEm: diasAtras(0, 10, 5), atualizadoEm: diasAtras(0, 10, 20),
      mensagens: [
        m('cliente', 'O P150 liga, mas o motor não parte quando tento armar.', 0, 10, 5),
        m('ia', 'Vamos conferir o básico antes de chamar a equipe:', 0, 10, 6, {
          passos: ['Confira se a bateria está bem encaixada e com carga suficiente.', 'Verifique se há aviso no aplicativo do controle e atualize o que ele pedir.', 'Desligue, espere 30 segundos e ligue de novo com o drone em piso plano.', 'Se o motor continuar sem partir, não force: chame a equipe técnica.'],
          fonte: 'Manual XAG, cap. 5',
        }),
        m('cliente', 'Fiz tudo isso e nada. O motor 2 nem faz barulho.', 0, 10, 18),
        m('ia', 'Não consegui resolver pelo manual. Chamei a equipe técnica para falar com você.', 0, 10, 20),
      ],
    },
    {
      id: 'cha-8', numero: 8, clienteId: 'cli-02', equipamentoId: 'eqp-21', assunto: 'Bico do P100 Pro entupindo', status: 'ia',
      abertoEm: diasAtras(4, 8, 10), atualizadoEm: diasAtras(4, 8, 13),
      mensagens: [
        m('cliente', 'O bico do P100 Pro entope depois de uns 20 minutos de voo.', 4, 8, 10),
        m('ia', 'Costuma ser resíduo de calda seca. Faça a limpeza:', 4, 8, 11, {
          passos: ['Esvazie o tanque e enxágue com água limpa.', 'Passe água pelo sistema por alguns minutos para limpar bomba, mangueiras e bicos.', 'Desmonte e lave os bicos e o filtro.', 'Deixe secar à sombra antes de guardar.'],
          fonte: 'Manual XAG, cap. 7',
        }),
        m('cliente', 'Vou lavar hoje à noite.', 4, 8, 13),
      ],
    },
    {
      id: 'cha-10', numero: 10, clienteId: 'cli-08', equipamentoId: 'eqp-12', assunto: 'RTK não fixa de manhã', status: 'resolvido',
      abertoEm: diasAtras(8, 6, 40), atualizadoEm: diasAtras(8, 6, 55),
      mensagens: [
        m('cliente', 'A base RTK não fixa de manhã cedo, fica só procurando sinal.', 8, 6, 40),
        m('ia', 'Confira a instalação da base:', 8, 6, 41, {
          passos: ['Instale a base em local aberto, longe de árvores e construções.', 'Confira se a base e o drone usam o mesmo canal e a mesma rede.', 'Aguarde a base fixar antes de ligar o drone.', 'Se a fixação não vier, reinicie a base e o drone, nessa ordem.'],
          fonte: 'Manual do RTK, cap. 3',
        }),
        m('cliente', 'Mudei a base de lugar e fixou.', 8, 6, 55),
      ],
    },
  ]
}
