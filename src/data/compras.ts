import type { Cotacao, Fornecedor } from '@/types'
import { diasAtras } from './util'
import { idProduto } from './produtos'

export function criarFornecedores(): Fornecedor[] {
  return [
    { id: 'for-1', nome: 'AgroParts Distribuidora', cidade: 'Ribeirão Preto', contato: 'Renato Almeida', fone: '(77) 90000-0081', email: 'vendas@agroparts.exemplo.com.br', categorias: ['Propulsão', 'Estrutura', 'Pulverização'], prazoMedioDias: 5 },
    { id: 'for-2', nome: 'Rotor Sul Peças', cidade: 'Passo Fundo', contato: 'Camila Duarte', fone: '(77) 90000-0082', email: 'comercial@rotorsul.exemplo.com.br', categorias: ['Propulsão', 'Eletrônica'], prazoMedioDias: 7 },
    { id: 'for-3', nome: 'DroneTech Importadora', cidade: 'São Paulo', contato: 'Fábio Nogueira', fone: '(77) 90000-0083', email: 'pedidos@dronetech.exemplo.com.br', categorias: ['Eletrônica', 'Sensores', 'Drones', 'Acessórios'], prazoMedioDias: 12 },
    { id: 'for-4', nome: 'Baterias Centro-Oeste', cidade: 'Goiânia', contato: 'Marta Queiroz', fone: '(77) 90000-0084', email: 'atendimento@bateriascentro.exemplo.com.br', categorias: ['Energia'], prazoMedioDias: 6 },
    { id: 'for-5', nome: 'Hélices & Cia', cidade: 'Curitiba', contato: 'Jorge Prado', fone: '(77) 90000-0085', email: 'contato@helicesecia.exemplo.com.br', categorias: ['Propulsão', 'Acessórios'], prazoMedioDias: 4 },
  ]
}

export function criarCotacoes(): Cotacao[] {
  return [
    {
      id: 'cot-1', numero: 1, titulo: 'Reposição de hélices e bicos do T40', criadaEm: diasAtras(1), status: 'rascunho',
      itens: [
        { produtoId: idProduto('hel-t40'), descricao: 'Hélice T40 (par)', quantidade: 12 },
        { produtoId: idProduto('bico-t40'), descricao: 'Bico centrífugo T40', quantidade: 10 },
        { produtoId: idProduto('filtro-tanque'), descricao: 'Filtro do tanque', quantidade: 8 },
      ],
      fornecedorIds: ['for-1', 'for-5'], respostas: [],
    },
    {
      id: 'cot-2', numero: 2, titulo: 'Baterias e carregador XAG para a revenda', criadaEm: diasAtras(4), status: 'enviada',
      itens: [
        { produtoId: idProduto('bat-xag'), descricao: 'Bateria inteligente XAG', quantidade: 6 },
        { produtoId: idProduto('carregador-xag'), descricao: 'Carregador XAG', quantidade: 3 },
      ],
      fornecedorIds: ['for-3', 'for-4'], respostas: [],
    },
    {
      id: 'cot-3', numero: 3, titulo: 'Motor e ESC para a OS 1035', osId: 'os-1035', criadaEm: diasAtras(6), status: 'respondida',
      itens: [
        { produtoId: idProduto('mot-xag'), descricao: 'Motor de propulsão XAG', quantidade: 2 },
        { produtoId: idProduto('esc-xag'), descricao: 'ESC XAG', quantidade: 2 },
        { produtoId: idProduto('hel-xag'), descricao: 'Hélices XAG (par)', quantidade: 4 },
      ],
      fornecedorIds: ['for-1', 'for-2', 'for-3'],
      respostas: [
        { fornecedorId: 'for-1', precos: [1240, 720, 270], frete: 120, outrasDespesas: 0, prazoDias: 5, recebidaEm: diasAtras(4, 10) },
        { fornecedorId: 'for-2', precos: [1150, 760, 0], frete: 95, outrasDespesas: 35, prazoDias: 8, observacao: 'Hélices em falta, sem previsão.', recebidaEm: diasAtras(3, 15) },
        { fornecedorId: 'for-3', precos: [1090, 650, 255], frete: 0, outrasDespesas: 180, prazoDias: 14, observacao: 'Importação: taxas já incluídas em outras despesas.', recebidaEm: diasAtras(2, 9) },
      ],
    },
    {
      id: 'cot-4', numero: 4, titulo: 'Bicos, hélices e tanque XAG para a safra', criadaEm: diasAtras(3), status: 'enviada',
      itens: [
        { produtoId: idProduto('bico-xag'), descricao: 'Bico centrífugo XAG', quantidade: 12 },
        { produtoId: idProduto('hel-xag'), descricao: 'Hélices XAG (par)', quantidade: 16 },
        { produtoId: idProduto('tanque-xag'), descricao: 'Tanque de calda XAG 40 L', quantidade: 2 },
      ],
      fornecedorIds: ['for-1', 'for-5'], respostas: [],
    },
    {
      id: 'cot-5', numero: 5, titulo: 'Bateria e bomba EAVision', criadaEm: diasAtras(2), status: 'rascunho',
      itens: [
        { produtoId: idProduto('bat-ea'), descricao: 'Bateria inteligente EAVision', quantidade: 3 },
        { produtoId: idProduto('bomba-ea'), descricao: 'Bomba de pulverização EAVision', quantidade: 2 },
        { produtoId: idProduto('bico-ea'), descricao: 'Bico centrífugo EAVision', quantidade: 6 },
      ],
      fornecedorIds: ['for-3', 'for-4'], respostas: [],
    },
    {
      id: 'cot-6', numero: 6, titulo: 'Peças TopXGun FP300', osId: 'os-1048', criadaEm: diasAtras(5), status: 'rascunho',
      itens: [
        { produtoId: idProduto('esc-tx'), descricao: 'ESC TopXGun FP300', quantidade: 2 },
        { produtoId: idProduto('hel-tx'), descricao: 'Hélices TopXGun FP300 (par)', quantidade: 4 },
        { produtoId: idProduto('tanque-tx'), descricao: 'Tanque de calda TopXGun FP300', quantidade: 1 },
      ],
      fornecedorIds: ['for-3'], respostas: [],
    },
  ]
}
