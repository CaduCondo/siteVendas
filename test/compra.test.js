import test from 'node:test';
import assert from 'node:assert/strict';
import { comparar, paraCliente } from '../src/comparar.js';
import { conferirCarrinho, criarPedido } from '../src/pedido.js';
import { CARTOES_TESTE } from '../src/pagamento.js';

const o = (loja, nome, preco, extra = {}) => ({ loja, nome, preco, ...extra });
const ofertas = [
  o('giga', 'Arroz Tio João Tipo 1 5kg', 28.9, { imagens: ['https://img.loja-a.com/a.jpg', 'https://img.loja-a.com/b.jpg'], descricao: 'Arroz branco longo fino' }),
  o('tenda', 'Arroz Branco Tio João 5 Kg', 26.5, { imagem: 'https://img.loja-b.com/c.jpg' }),
  o('amazon', 'Arroz Tio João Tipo 1 5kg', 31),
  o('paodeacucar', 'Feijão Camil Carioca 1kg', 8.5),
  o('atacadao', 'Óleo de Soja Liza 900ml', 7.2),
];
const produtos = comparar(ofertas);
const arroz = produtos.find((p) => /arroz/i.test(p.nome));
const feijao = produtos.find((p) => /feij/i.test(p.nome));
const oleo = produtos.find((p) => /leo/i.test(p.nome));

test('#52 detalhe: comparação anônima, ordenada, sem nome de loja', () => {
  const [pub] = paraCliente([arroz]);
  assert.deepEqual(pub.comparacao.map((c) => c.rotulo), ['Fonte 1', 'Fonte 2', 'Fonte 3']);
  assert.deepEqual(pub.comparacao.map((c) => c.preco), [26.5, 28.9, 31]);
  assert.equal(pub.comparacao[1].diferenca, 2.4);
  const texto = JSON.stringify(pub).toLowerCase();
  for (const t of ['giga', 'tenda', 'amazon', 'loja-a', 'loja-b', 'https://']) assert.ok(!texto.includes(t), t);
});

test('#50 imagens: várias passam pelo nosso endereço; sem imagem usa a padrão', () => {
  const [a] = paraCliente([arroz]);
  assert.equal(a.imagens.length, 3);
  assert.ok(a.imagens.every((u) => u.startsWith('/api/imagem?c=')));
  assert.equal(a.semImagem, false);
  const [f] = paraCliente([feijao]);
  assert.deepEqual(f.imagens, []);
  assert.equal(f.semImagem, true);
});

test('#53 carrinho: confere preço, soma e junta entregas por fonte sem nomear a fonte', () => {
  const c = conferirCarrinho([{ chave: arroz.chave, qtd: 2 }, { chave: feijao.chave, qtd: 1 }, { chave: oleo.chave, qtd: 3 }], produtos);
  assert.equal(c.subtotal, 53 + 8.5 + 21.6);
  assert.equal(c.entregas.length, 3);
  assert.deepEqual(c.entregas.map((e) => e.rotulo), ['Entrega 1', 'Entrega 2', 'Entrega 3']);
  assert.equal(c.total, c.subtotal + c.frete);
  const texto = JSON.stringify(c).toLowerCase();
  for (const t of ['giga', 'tenda', 'paodeacucar', 'atacadao']) assert.ok(!texto.includes(t), t);
});

test('#53 carrinho: preço mudou avisa; produto inexistente e quantidade inválida saem', () => {
  const c = conferirCarrinho([{ chave: arroz.chave, qtd: 1, precoVisto: 30 }, { chave: 'nao-existe', qtd: 1 }, { chave: feijao.chave, qtd: 0 }], produtos);
  assert.ok(c.avisos.some((a) => a.includes('o preço mudou')));
  assert.equal(c.entregas.length, 1);
  assert.equal(c.itens.filter((i) => i.indisponivel).length, 2);
});

test('#53 frete grátis acima de R$ 150 por entrega', () => {
  const c = conferirCarrinho([{ chave: arroz.chave, qtd: 6 }], produtos);
  assert.equal(c.frete, 0);
});

const cliente = { nome: 'Ana Teste', cpf: '529.982.247-25', email: 'ana@exemplo.com', celular: '55 (11) 98765-4321' };
const endereco = { cep: '01310-100', rua: 'Av. Paulista', numero: '1000', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'sp' };
const cartao = (numero) => ({ tipo: 'cartao', numero, validade: '12/30', cvv: '123', titular: 'ANA TESTE' });

test('#54 checkout valida dados e carrinho vazio', async () => {
  const r = await criarPedido({ itens: [], cliente: { nome: '', email: 'x' }, endereco: { cep: '123' }, pagamento: { tipo: 'cartao' } }, produtos);
  assert.equal(r.status, 400);
  for (const campo of ['nome', 'cpf', 'email', 'celular', 'cep', 'rua', 'bairro', 'carrinho', 'numeroCasa', 'numero']) assert.ok(r.corpo.erros[campo], campo);
});

test('#55 pagamento aprovado confirma o pedido e não devolve o número do cartão', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1 }], cliente, endereco, pagamento: cartao(CARTOES_TESTE.aprovado) }, produtos);
  assert.equal(r.status, 201);
  assert.equal(r.corpo.pedido.status, 'confirmado');
  assert.match(r.corpo.pedido.numero, /^SV-/);
  assert.equal(r.corpo.pedido.pagamento.final, '4242');
  assert.ok(!JSON.stringify(r.corpo).includes(CARTOES_TESTE.aprovado));
});

test('#55 pagamento recusado não confirma e mantém o motivo', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1 }], cliente, endereco, pagamento: cartao(CARTOES_TESTE.recusado) }, produtos);
  assert.equal(r.status, 402);
  assert.equal(r.corpo.pedido.status, 'recusado');
});

test('#55 Pix fica aguardando pagamento com código', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1 }], cliente, endereco, pagamento: { tipo: 'pix' } }, produtos);
  assert.equal(r.status, 201);
  assert.equal(r.corpo.pedido.status, 'aguardando_pagamento');
  assert.match(r.corpo.pedido.pagamento.codigoPix, /^PIX-SIMULADO/);
});

test('#53 preço mudou desde que o cliente viu: não cobra (409)', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1, precoVisto: 40 }], cliente, endereco, pagamento: { tipo: 'pix' } }, produtos);
  assert.equal(r.status, 409);
});

test('#56 pedido com 2 fontes vira 2 entregas, cada uma com status', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1 }, { chave: feijao.chave, qtd: 1 }], cliente, endereco, pagamento: cartao(CARTOES_TESTE.aprovado) }, produtos);
  assert.equal(r.corpo.pedido.entregas.length, 2);
  assert.ok(r.corpo.pedido.entregas.every((e) => e.status));
});

test('#68 #70 servidor valida CPF, celular, cartão vencido e CVV', async () => {
  const r = await criarPedido({ itens: [{ chave: arroz.chave, qtd: 1 }], cliente: { ...cliente, cpf: '111.111.111-11', celular: '123' }, endereco,
    pagamento: { tipo: 'cartao', numero: CARTOES_TESTE.aprovado, validade: '01/20', cvv: '12', titular: 'ANA' } }, produtos);
  assert.equal(r.status, 400);
  assert.equal(r.corpo.erros.cpf, 'CPF inválido.');
  assert.match(r.corpo.erros.celular, /inválido/);
  assert.equal(r.corpo.erros.validade, 'Cartão vencido.');
  assert.match(r.corpo.erros.cvv, /3 números/);
});
