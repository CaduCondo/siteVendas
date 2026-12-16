import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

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
