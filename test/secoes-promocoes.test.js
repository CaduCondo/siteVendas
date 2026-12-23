import test from 'node:test';
import assert from 'node:assert/strict';
import { secaoDe } from '../src/categorias.js';
import { promocoes } from '../src/promocoes.js';

test('secaoDe classifica pelo nome', () => {
  assert.equal(secaoDe('Arroz Camil Integral 1kg'), 'mercearia');
  assert.equal(secaoDe('Refrigerante Coca-Cola Original 2L'), 'bebidas');
  assert.equal(secaoDe('Leite Integral Italac 1L'), 'laticinios');
  assert.equal(secaoDe('Produto Misterioso'), null);
});

test('promocoes: só desconto grande, com 2+ fontes, do maior para o menor', () => {
  const mk = (nome, preco, economia, lojasComparadas = 2) => ({ nome, preco, economia, lojasComparadas });
  const r = promocoes([mk('A', 9, 1), mk('B', 8, 2), mk('C', 5, 5, 1), mk('D', 90, 10), mk('E', 7, 3), mk('F', 96, 4)]);
  // C só tem 1 fonte e F tem só 4% de diferença: ficam de fora
  assert.deepEqual(r.map((p) => p.nome), ['E', 'B', 'D', 'A']);
  assert.equal(r[0].descontoPct, 30);
});
