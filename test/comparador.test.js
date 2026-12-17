import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { identificar, lerMedida } from '../src/normalizar.js';
import { comparar, paraCliente, buscar, ordenar, precoPorMedida } from '../src/comparar.js';

const amostra = JSON.parse(readFileSync(new URL('../data/ofertas-amostra.json', import.meta.url))).ofertas;

test('lê medidas em formatos diferentes', () => {
  assert.deepEqual(lerMedida('Garrafa Pet 2 Litros'), { valor: 2000, unidade: 'ml' });
  assert.deepEqual(lerMedida('Pet 2,5l'), { valor: 2500, unidade: 'ml' });
  assert.deepEqual(lerMedida('Pet 2.5L'), { valor: 2500, unidade: 'ml' });
  assert.deepEqual(lerMedida('Lata 350Ml'), { valor: 350, unidade: 'ml' });
  assert.deepEqual(lerMedida('Arroz 5kg'), { valor: 5000, unidade: 'g' });
});

test('mesmo produto com nomes diferentes em cada loja vira a mesma chave', () => {
  const nomes = [
    'Refrigerante Zero Açúcar Coca-Cola Garrafa 2L',          // Pão de Açúcar
    'Refrigerante Coca Cola Sem Açúcar Garrafa Pet 2 Litros', // Giga
    'Refrigerante Zero Açúcar Coca-Cola Garrafa 2l',          // Tenda
    'Refrigerante Coca-Cola Zero Açúcar 2L',                  // Atacadão
  ];
  const chaves = new Set(nomes.map((n) => identificar(n).chave));
  assert.equal(chaves.size, 1);
});

test('original, zero e tamanhos diferentes não se misturam', () => {
  const a = identificar('Refrigerante Coca-Cola 2L').chave;
  const b = identificar('Refrigerante Coca-Cola Zero Açúcar 2L').chave;
  const c = identificar('Refrigerante Coca-Cola Original 2,5L').chave;
  assert.notEqual(a, b);
  assert.notEqual(a, c);
});

test('kits e combinações ficam de fora', () => {
  assert.equal(identificar('Kit 4x Coca-Cola sem Açúcar Pet 2L'), null);
  assert.equal(identificar('Refrigerante Coca-Cola e Fanta Guaraná Pack 2x2L'), null);
});

test('escolhe a loja mais barata', () => {
  const itens = comparar(amostra);
  const coca2l = itens.find((i) => i.chave === 'coca-cola|original|2000ml');
  assert.equal(coca2l.preco, 10.99);
  assert.equal(coca2l._interno.loja, 'paodeacucar');
  assert.equal(coca2l.lojasComparadas, 4);
  assert.equal(coca2l.economia, 1.6);
});

test('com preço condicional ligado, considera app/cartão/atacado', () => {
  const itens = comparar(amostra, { usarPrecoCondicional: true });
  const coca25 = itens.find((i) => i.chave === 'coca-cola|original|2500ml');
  assert.equal(coca25.preco, 10.89); // Tenda, sem condição, ainda ganha do Atacadão 6+ (11,99)
});

test('produto só na Amazon/Mercado Livre não entra', () => {
  const itens = comparar([
    { loja: 'amazon', nome: 'Refrigerante Schweppes Citrus 1,5L', preco: 7.5, url: 'x', coletadoEm: '' },
    { loja: 'mercadolivre', nome: 'Refrigerante Coca-Cola 2L', preco: 9.9, url: 'y', coletadoEm: '' },
    { loja: 'tenda', nome: 'Refrigerante Coca-Cola Original 2L', preco: 12.49, url: 'z', coletadoEm: '' },
  ]);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].preco, 9.9); // ML pode vencer, porque o produto existe no Tenda
  assert.equal(itens[0]._interno.loja, 'mercadolivre');
});

test('item sem estoque é ignorado', () => {
  const itens = comparar([
    { loja: 'paodeacucar', nome: 'Refrigerante Coca-Cola 2L', preco: 5, disponivel: false, url: '', coletadoEm: '' },
    { loja: 'tenda', nome: 'Refrigerante Coca-Cola Original 2L', preco: 12.49, url: '', coletadoEm: '' },
  ]);
  assert.equal(itens[0].preco, 12.49);
});

test('o cliente nunca vê a loja', () => {
  const publico = paraCliente(comparar(amostra));
  const texto = JSON.stringify(publico).toLowerCase();
  for (const loja of ['paodeacucar', 'giga', 'tenda', 'atacadao', 'carrefour', 'http']) {
    assert.ok(!texto.includes(loja), `vazou "${loja}"`);
  }
});

test('busca ignora acento e ordem das palavras', () => {
  const itens = comparar(amostra);
  const r = buscar(itens, '2l coca zero');
  assert.ok(r.some((i) => i.chave === 'coca-cola|zero|2000ml'));
});

test('pack e unidade são o mesmo produto e comparam pelo preço de cada unidade', () => {
  const itens = comparar([
    { loja: 'paodeacucar', nome: 'Coca-Cola Sabor Sem Açúcar PET 2L - Pack com 6', preco: 60, url: 'a', coletadoEm: '' },
    { loja: 'tenda', nome: 'Refrigerante Zero Açúcar Coca-Cola Garrafa 2l', preco: 12.49, url: 'b', coletadoEm: '' },
  ]);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].preco, 10); // R$ 60 / 6
  assert.equal(itens[0].quantidadeMinima, 6);
  assert.equal(itens[0].precoDoPack, 60);
  assert.equal(itens[0].lojasComparadas, 2);
});

test('pack mais caro que a unidade perde', () => {
  const itens = comparar(amostra);
  const zero2l = itens.find((i) => i.chave === 'coca-cola|zero|2000ml');
  assert.equal(zero2l.preco, 10.99);
  assert.equal(zero2l.quantidadeMinima, 1);
});

test('calcula preço por litro e por quilo', () => {
  assert.equal(precoPorMedida(10.99, { valor: 2000, unidade: 'ml' }).precoPorLitro, 5.5);
  assert.equal(precoPorMedida(5, { valor: 500, unidade: 'g' }).precoPorQuilo, 10);
});

test('ordena por preço por litro: 2,5L mais barato por litro que 1L', () => {
  const itens = ordenar(comparar(amostra), 'preco-medida');
  const ordem = itens.map((i) => i.precoPorLitro);
  assert.deepEqual(ordem, [...ordem].sort((a, b) => a - b));
  const i25 = itens.findIndex((i) => i.chave === 'coca-cola|original|2500ml');
  const i1 = itens.findIndex((i) => i.chave === 'coca-cola|original|1000ml');
  assert.ok(i25 < i1);
});
