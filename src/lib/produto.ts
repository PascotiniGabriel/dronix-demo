/** Nome do produto em um só lugar: trocar aqui (e no CLAUDE.md, index.html e vite.config.ts) renomeia a demo. */
export const PRODUTO = {
  nome: 'Dronix',
  /** Texto curto de apresentação. */
  descricao: 'Gestão para revendas e assistências de drones agrícolas de qualquer marca',
  /** Prefixo das chaves de armazenamento local. */
  prefixo: 'dronix',
} as const

/** Empresa fictícia da demo. */
export const EMPRESA_DEMO = {
  nome: 'Revenda Exemplo Drones',
  nomeCurto: 'Revenda Exemplo',
  cnpj: '00.000.000/0001-00',
} as const

/** WhatsApp para contato (somente dígitos com DDI, ex.: 5577900000000). Vazio esconde o link da faixa de confiança. */
export const WHATSAPP = ''
