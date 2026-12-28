// Reforço da auditoria (#88): cada palavra da lista de seções é testada de verdade.
// A mutação mostrou que trocar/apagar uma palavra da lista passava despercebido.
import test from 'node:test';
import assert from 'node:assert/strict';
import { secaoDe, SECOES } from '../src/categorias.js';

const TABELA = {
  bebidas: ['refrigerante', 'coca', 'cola', 'pepsi', 'guarana', 'fanta', 'sprite', 'suco', 'agua', 'cerveja', 'vinho', 'energetico', 'cha', 'tonica', 'soda'],
  laticinios: ['leite', 'queijo', 'iogurte', 'manteiga', 'requeijao', 'presunto', 'mussarela', 'creme'],
  padaria: ['pao', 'paes', 'bisnaga', 'torrada', 'bolo', 'croissant'],
  hortifruti: ['banana', 'maca', 'laranja', 'tomate', 'cebola', 'batata', 'alface', 'cenoura', 'limao', 'fruta', 'verdura'],
  acougue: ['carne', 'frango', 'linguica', 'bife', 'peixe', 'picanha', 'costela', 'file'],
  limpeza: ['detergente', 'sabao', 'amaciante', 'desinfetante', 'agua sanitaria', 'limpador', 'esponja', 'multiuso'],
  higiene: ['shampoo', 'condicionador', 'sabonete', 'creme dental', 'escova', 'desodorante', 'papel higienico', 'fralda'],
  mercearia: ['arroz', 'feijao', 'acucar', 'oleo', 'macarrao', 'farinha', 'sal', 'cafe', 'molho', 'biscoito', 'bolacha', 'milho', 'azeite', 'tempero', 'fuba', 'aveia'],
};
// Achado da auditoria: "água sanitária" caía em Bebidas e "creme dental" em Laticínios. Vale a palavra mais longa.
const ESPERADO_ESPECIAL = { 'agua sanitaria': 'limpeza', 'creme dental': 'higiene' };

test('as 8 seções do menu têm id e nome certos, nesta ordem', () => {
  assert.deepEqual(SECOES.map((s) => s.id), ['bebidas', 'mercearia', 'laticinios', 'padaria', 'hortifruti', 'acougue', 'limpeza', 'higiene']);
  assert.deepEqual(SECOES.map((s) => s.nome), ['Bebidas', 'Mercearia', 'Laticínios e frios', 'Padaria', 'Hortifrúti', 'Açougue e peixaria', 'Limpeza', 'Higiene e beleza']);
});

for (const [secao, palavras] of Object.entries(TABELA)) {
  for (const p of palavras) {
    test(`"${p}" classifica em ${ESPERADO_ESPECIAL[p] || secao}`, () => {
      assert.equal(secaoDe(`Marca ${p} 1kg`), ESPERADO_ESPECIAL[p] || secao);
    });
  }
}

test('só reconhece palavra inteira, ignora acento e maiúsculas', () => {
  assert.equal(secaoDe('ARROZ'), 'mercearia');
  assert.equal(secaoDe('Açúcar Refinado'), 'mercearia');
  assert.equal(secaoDe('Feijão-preto'), 'mercearia');
  assert.equal(secaoDe('salgadinho'), null);   // "sal" dentro de outra palavra não conta
  assert.equal(secaoDe('colateral'), null);
});

test('nome vazio, estranho ou sem palavra conhecida não tem seção', () => {
  assert.equal(secaoDe(''), null);
  assert.equal(secaoDe('xyz 123'), null);
  assert.equal(secaoDe(undefined), null);
});
