import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { comparar, paraCliente } from '../../src/comparar.js';

const { Given, When, Then } = createBdd();
let resposta;
let corpo;

When('eu consulto a API de produtos', async ({ request }) => {
  resposta = await request.get('/api/produtos');
  corpo = await resposta.json();
});

When('eu consulto a API de produtos com a busca {string}', async ({ request }, q) => {
  resposta = await request.get('/api/produtos', { params: { q } });
  corpo = await resposta.json();
});

Then('a resposta é bem-sucedida', async ({}) => {
  expect(resposta.ok()).toBeTruthy();
});

Then('existe pelo menos {int} produto na resposta', async ({}, minimo) => {
  expect(corpo.length).toBeGreaterThanOrEqual(minimo);
});

Then('a resposta traz {int} produtos', async ({}, quantos) => {
  expect(corpo).toHaveLength(quantos);
});

Then('o produto {string} custa {float}', async ({}, nome, preco) => {
  const item = corpo.find((p) => p.nome === nome);
  expect(item, `produto "${nome}" não encontrado`).toBeTruthy();
  expect(item.preco).toBe(preco);
});

Then('esse produto foi comparado em {int} lojas', async ({}, lojas) => {
  expect(corpo[0].lojasComparadas).toBe(lojas);
});

Then('a resposta não revela nenhuma loja', async ({}) => {
  const texto = JSON.stringify(corpo).toLowerCase();
  for (const termo of ['paodeacucar', 'pão de açúcar', 'giga', 'tenda', 'atacad', 'carrefour', 'amazon', 'mercadolivre', 'http', '_interno']) {
    expect(texto, `vazou "${termo}"`).not.toContain(termo);
  }
});

When('eu consulto a API de produtos com a busca {string} ordenada por {string}', async ({ request }, q, ordem) => {
  resposta = await request.get('/api/produtos', { params: { q, ordem } });
  corpo = await resposta.json();
});

Then('o produto {string} custa {float} por litro', async ({}, nome, valor) => {
  const item = corpo.find((p) => p.nome === nome);
  expect(item, `produto "${nome}" não encontrado`).toBeTruthy();
  expect(item.precoPorLitro).toBe(valor);
});

Then('a resposta está ordenada do menor para o maior preço por litro', async ({}) => {
  const valores = corpo.map((p) => p.precoPorLitro);
  expect(valores.length).toBeGreaterThan(1);
  expect(valores).toEqual([...valores].sort((a, b) => a - b));
});

// Cenário de regra de negócio sem depender dos dados de amostra: usa o comparador direto.
let ofertasMontadas = [];
let comparado = [];

Given('que a loja {string} vende {string} a {float} e a loja {string} vende {string} a {float}', async ({}, l1, n1, p1, l2, n2, p2) => {
  ofertasMontadas = [
    { loja: l1, nome: n1, preco: p1, url: '', coletadoEm: '' },
    { loja: l2, nome: n2, preco: p2, url: '', coletadoEm: '' },
  ];
});

When('eu comparo as ofertas', async ({}) => {
  comparado = paraCliente(comparar(ofertasMontadas));
});

Then('o produto {string} custa {float} por unidade e exige comprar {int}', async ({}, nome, preco, qtd) => {
  const item = comparado.find((p) => p.nome === nome);
  expect(item, `produto "${nome}" não encontrado`).toBeTruthy();
  expect(item.preco).toBe(preco);
  expect(item.quantidadeMinima).toBe(qtd);
});

Then('a comparação mostra {string} por {float} em {int} loja', async ({}, nome, preco, lojas) => {
  const item = comparado.find((p) => p.nome === nome);
  expect(item, `produto "${nome}" não encontrado`).toBeTruthy();
  expect(item.preco).toBe(preco);
  expect(item.lojasComparadas).toBe(lojas);
});
