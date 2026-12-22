import test from 'node:test';
import assert from 'node:assert/strict';
import { comparar } from '../src/comparar.js';

const o = (loja, nome, preco, extra = {}) => ({ loja, nome, preco, ...extra });

test('#48 mesmo arroz em lojas diferentes vira um produto só', () => {
  const r = comparar([
    o('giga', 'Arroz Tio João Tipo 1 5kg', 28.9),
    o('tenda', 'Arroz Branco Tio João 5 Kg', 26.5),
  ]);
  const arroz = r.filter((i) => /arroz/i.test(i.nome));
  assert.equal(arroz.length, 1);
  assert.equal(arroz[0].preco, 26.5);
});

test('#48 arroz integral e arroz branco da mesma marca são produtos diferentes', () => {
  const r = comparar([
    o('giga', 'Arroz Tio João Integral 1kg', 8),
    o('tenda', 'Arroz Tio João Parboilizado 1kg', 7),
  ]);
  assert.equal(r.length, 2);
});

test('#48 item só da Amazon fica de fora', () => {
  assert.equal(comparar([o('amazon', 'Feijão Camil Carioca 1kg', 8)]).length, 0);
});

test('#49 mesmo EAN junta nomes diferentes; EAN diferente separa nomes iguais', () => {
  const junta = comparar([
    o('giga', 'Café Pilão Tradicional 500g', 20, { ean: '7896089012316' }),
    o('tenda', 'Pilão café torrado moído 500 g', 18, { ean: '7896089012316' }),
  ]);
  assert.equal(junta.length, 1);
  const separa = comparar([
    o('giga', 'Biscoito Recheado 130g', 3, { ean: '7891000100103' }),
    o('tenda', 'Biscoito Recheado 130g', 2, { ean: '7891000100110' }),
  ]);
  assert.equal(separa.length, 2);
});

test('refrigerante de sabor desconhecido continua fora', () => {
  assert.equal(comparar([o('giga', 'Coca-Cola Triple Z 2L', 9)]).length, 0);
});
