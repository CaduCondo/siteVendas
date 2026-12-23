// Seções do mercado (menu do site). Classificação por palavras do nome; produto sem palavra conhecida fica sem seção.
export const SECOES = [
  { id: 'bebidas', nome: 'Bebidas' },
  { id: 'mercearia', nome: 'Mercearia' },
  { id: 'laticinios', nome: 'Laticínios e frios' },
  { id: 'padaria', nome: 'Padaria' },
  { id: 'hortifruti', nome: 'Hortifrúti' },
  { id: 'acougue', nome: 'Açougue e peixaria' },
  { id: 'limpeza', nome: 'Limpeza' },
  { id: 'higiene', nome: 'Higiene e beleza' },
];

const PALAVRAS = {
  bebidas: ['refrigerante', 'coca', 'cola', 'pepsi', 'guarana', 'fanta', 'sprite', 'suco', 'agua', 'cerveja', 'vinho', 'energetico', 'cha', 'tonica', 'soda'],
  laticinios: ['leite', 'queijo', 'iogurte', 'manteiga', 'requeijao', 'presunto', 'mussarela', 'creme'],
  padaria: ['pao', 'paes', 'bisnaga', 'torrada', 'bolo', 'croissant'],
  hortifruti: ['banana', 'maca', 'laranja', 'tomate', 'cebola', 'batata', 'alface', 'cenoura', 'limao', 'fruta', 'verdura'],
  acougue: ['carne', 'frango', 'linguica', 'bife', 'peixe', 'picanha', 'costela', 'file'],
  limpeza: ['detergente', 'sabao', 'amaciante', 'desinfetante', 'agua sanitaria', 'limpador', 'esponja', 'multiuso'],
  higiene: ['shampoo', 'condicionador', 'sabonete', 'creme dental', 'escova', 'desodorante', 'papel higienico', 'fralda'],
  mercearia: ['arroz', 'feijao', 'acucar', 'oleo', 'macarrao', 'farinha', 'sal', 'cafe', 'molho', 'biscoito', 'bolacha', 'milho', 'azeite', 'tempero', 'fuba', 'aveia'],
};

const semAcento = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Seção do produto pelo nome (ou null). Procura palavra inteira, na ordem de PALAVRAS. */
export function secaoDe(nome) {
  const texto = ' ' + semAcento(nome).replace(/[^a-z0-9]+/g, ' ') + ' ';
  for (const [secao, palavras] of Object.entries(PALAVRAS)) if (palavras.some((p) => texto.includes(' ' + p + ' '))) return secao;
  return null;
}
