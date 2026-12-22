import test from 'node:test';
import assert from 'node:assert/strict';
import { cpfValido, mascaraCpf, erroCpf, erroEmail, mascaraCelular, erroCelular, mascaraCep, erroCep, mascaraCartao, erroCartao, mascaraValidade, erroValidade, erroCvv } from '../public/validacao.js';

const hoje = new Date(2026, 11, 22); // 22/12/2026

test('#68 CPF: válido, inválido, repetido e máscara', () => {
  assert.equal(cpfValido('529.982.247-25'), true);
  assert.equal(cpfValido('52998224725'), true);
  assert.equal(cpfValido('529.982.247-24'), false);
  assert.equal(cpfValido('111.111.111-11'), false);
  assert.equal(cpfValido('123'), false);
  assert.equal(mascaraCpf('52998224725'), '529.982.247-25');
  assert.equal(erroCpf('529.982.247-24'), 'CPF inválido.');
});

test('#68 e-mail precisa de @', () => {
  assert.equal(erroEmail('ana@exemplo.com'), '');
  assert.match(erroEmail('anaexemplo.com'), /inválido/);
  assert.match(erroEmail(''), /Informe/);
});

test('#68 celular 55 (XX) XXXXX-XXXX com máscara', () => {
  assert.equal(mascaraCelular('11987654321'), '55 (11) 98765-4321');
  assert.equal(mascaraCelular('5511987654321'), '55 (11) 98765-4321');
  assert.equal(erroCelular('55 (11) 98765-4321'), '');
  assert.match(erroCelular('55 (11) 8765-4321'), /inválido/);
});

test('#69 CEP: 5 números, hífen automático, mais 3 números, não aceita mais', () => {
  assert.equal(mascaraCep('05396220'), '05396-220');
  assert.equal(mascaraCep('053962209999'), '05396-220');
  assert.equal(erroCep('05396-220'), '');
  assert.match(erroCep('05396-2'), /inválido/);
});

test('#70 cartão: só números e 16 dígitos', () => {
  assert.equal(mascaraCartao('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(mascaraCartao('4242abc4242'), '4242 4242');
  assert.equal(erroCartao('4242 4242 4242 4242'), '');
  assert.match(erroCartao('4242 4242'), /16 números/);
});

test('#70 validade MM/AA: mês 1 a 12 e não vencida (hoje = dez/2026)', () => {
  assert.equal(mascaraValidade('1230'), '12/30');
  assert.equal(erroValidade('12/26', hoje), '');
  assert.equal(erroValidade('01/27', hoje), '');
  assert.equal(erroValidade('11/26', hoje), 'Cartão vencido.');
  assert.equal(erroValidade('12/25', hoje), 'Cartão vencido.');
  assert.match(erroValidade('13/30', hoje), /Mês inválido/);
  assert.match(erroValidade('00/30', hoje), /Mês inválido/);
  assert.match(erroValidade('1/3', hoje), /MM\/AA/);
});

test('#70 CVV: 3 números', () => {
  assert.equal(erroCvv('123'), '');
  assert.match(erroCvv('12'), /3 números/);
  assert.match(erroCvv('1234'), /3 números/);
});
