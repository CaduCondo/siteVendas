// Reforço da auditoria (#88): casos exatos de identificarOferta (medida, pack, EAN, kit), para a mutação não passar batida.
import test from 'node:test';
import assert from 'node:assert/strict';
import { identificarOferta } from '../src/produto.js';

const id = (nome, extra = {}) => identificarOferta({ nome, preco: 5, ...extra });

test('medida some da chave mas entra no fim: 5kg, 2,5 litros, 500ml, 1l', () => {
  assert.equal(id('Arroz Tio João 5kg').chave, 'arroz|joao|tio|5000g');
  assert.equal(id('Arroz Tio João 5 Kg').chave, id('Arroz Tio João 5kg').chave);
  assert.equal(id('Suco Natural 2,5 litros').chave.endsWith('|2500ml'), true);
  assert.equal(id('Molho de tomate 500ml').chave.endsWith('|500ml'), true);
  assert.equal(id('Leite Integral 1l').chave.endsWith('|1000ml'), true);
  assert.equal(id('Leite Integral 1 lt').chave, id('Leite Integral 1l').chave);
  assert.equal(id('Leite Integral 1 litro').chave, id('Leite Integral 1l').chave);
  assert.equal(id('Farinha Trigo').chave.endsWith('|un'), true);
});

test('quantidade de pack (c/, cx, caixa, fardo, N latas...) não vira palavra da chave', () => {
  const base = id('Biscoito Recheado 130g').chave;
  for (const nome of ['Biscoito Recheado 130g c/ 6', 'Biscoito Recheado 130g c/6', 'Biscoito Recheado 130g cx 6', 'Biscoito Recheado 130g caixa com 6',
    'Biscoito Recheado 130g fardo c/ 6', 'Biscoito Recheado 130g pack com 6', 'Biscoito Recheado 130g 6 unidades', 'Biscoito Recheado 130g 6 un', 'Biscoito Recheado 130g 2x']) {
    assert.equal(id(nome).chave, base, nome);
  }
  assert.equal(id('Cerveja 350ml 12 latas').chave, id('Cerveja 350ml').chave);
  assert.equal(id('Água 500ml 6 garrafas').chave, id('Água 500ml').chave);
  assert.equal(id('Cx. com 12 Achocolatado').chave, id('Achocolatado').chave);
});

test('palavras de embalagem/marketing são ignoradas, ordem e repetição não importam', () => {
  assert.equal(id('Pacote Feijão Preto Tradicional Novo').chave, id('Feijão Preto').chave);
  assert.equal(id('Feijão Preto Preto').chave, id('Preto Feijão').chave);
  assert.deepEqual(id('Feijão Preto').palavras, ['feijao', 'preto']);
});

test('Tipo 1 é ignorado, sinônimos de zero são unificados', () => {
  assert.equal(id('Arroz Tipo 1').chave, id('Arroz').chave);
  assert.equal(id('Chá Gelado Zero').chave, id('Chá Gelado Zero Açúcar').chave);
  assert.equal(id('Chá Gelado Diet').chave, id('Chá Gelado Light').chave);
  assert.notEqual(id('Chá Gelado Zero').chave, id('Chá Gelado').chave);
});

test('EAN: 8, 12, 13 e 14 dígitos valem (normalizados para 14); outros tamanhos ou só zeros não', () => {
  assert.equal(id('Qualquer', { ean: '7891000100103' }).chave, 'ean:07891000100103');
  assert.equal(id('Qualquer', { ean: '78910001' }).chave, 'ean:00000078910001');
  assert.equal(id('Qualquer', { ean: '789100010010' }).origem, 'ean');
  assert.equal(id('Qualquer', { ean: '07891000100103' }).origem, 'ean');
  assert.equal(id('Qualquer', { ean: '789-1000-100103' }).origem, 'ean');
  assert.equal(id('Arroz', { ean: '123456789' }).origem, 'generico');   // 9 dígitos
  assert.equal(id('Arroz', { ean: '0000000000000' }).origem, 'generico');   // só zeros
  assert.equal(id('Arroz', { ean: 'abc' }).origem, 'generico');
  assert.equal(id('Arroz', { ean: null }).origem, 'generico');
});

test('nome inválido, vazio, só espaços, kit ou só palavras neutras não identifica', () => {
  assert.equal(identificarOferta(null), null);
  assert.equal(identificarOferta(undefined), null);
  assert.equal(identificarOferta({}), null);
  assert.equal(identificarOferta({ nome: 123 }), null);
  assert.equal(id('   '), null);
  assert.equal(id('Kit Arroz e Feijão'), null);
  assert.equal(id('de da pacote'), null);
  assert.equal(id('5kg'), null);
  assert.equal(id('Qualquer', { ean: '7891000100103', nome: 'Kit Tudo' }), null);
});

test('refrigerante conhecido usa a regra específica; marca conhecida com sabor novo fica de fora', () => {
  assert.equal(id('Coca-Cola Original 2L').origem, 'refrigerante');
  assert.equal(id('Coca-Cola Sabor Inventado Novo 2L'), null);
});
