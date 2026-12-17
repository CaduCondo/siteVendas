import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';

const { Given, When, Then } = createBdd();

Given('que eu abro a página inicial', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('produto').first()).toBeVisible();
});

When('eu busco por {string}', async ({ page }, termo) => {
  await page.getByTestId('busca').fill(termo);
});

When('eu adiciono {string} à lista', async ({ page }, nome) => {
  const card = page.getByTestId('produto').filter({ hasText: nome }).first();
  await card.getByTestId('adicionar').click();
});

When('eu toco na sugestão {string}', async ({ page }, nome) => {
  await page.getByRole('button', { name: nome, exact: true }).tap();
});

Then('vejo produtos na lista de resultados', async ({ page }) => {
  expect(await page.getByTestId('produto').count()).toBeGreaterThan(0);
});

Then('todo produto mostra um preço em reais', async ({ page }) => {
  for (const preco of await page.getByTestId('preco').allTextContents()) {
    expect(preco).toMatch(/^R\$\s?\d+(\.\d{3})*,\d{2}$/);
  }
});

Then('vejo o produto {string} com o preço {string}', async ({ page }, nome, preco) => {
  const card = page.getByTestId('produto').filter({ hasText: nome });
  await expect(card).toHaveCount(1);
  await expect(card.getByTestId('preco')).toHaveText(preco);
});

Then('vejo a mensagem {string}', async ({ page }, texto) => {
  await expect(page.getByTestId('sem-resultado')).toHaveText(texto);
});

Then('minha lista tem {int} item', async ({ page }, n) => {
  await expect(page.getByTestId('item-da-lista')).toHaveCount(n);
});

Then('o total da lista é {string}', async ({ page }, total) => {
  await expect(page.getByTestId('total')).toHaveText(total);
});

Then('a página não menciona nenhuma loja', async ({ page }) => {
  const texto = (await page.locator('body').innerText()).toLowerCase();
  for (const termo of ['pão de açúcar', 'giga', 'tenda', 'atacadão', 'carrefour', 'amazon', 'mercado livre']) {
    expect(texto).not.toContain(termo);
  }
});

Then('a página não rola para os lados', async ({ page }) => {
  const rola = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(rola).toBe(false);
});

When('eu ordeno por {string}', async ({ page }, opcao) => {
  await page.getByTestId('ordem').selectOption({ label: opcao });
});

Then('vejo o preço por litro {string} no produto {string}', async ({ page }, texto, nome) => {
  const card = page.getByTestId('produto').filter({ hasText: nome });
  await expect(card.getByTestId('preco-medida')).toHaveText(texto);
});

Then('o primeiro produto é {string}', async ({ page }, nome) => {
  await expect(page.getByTestId('produto').first()).toContainText(nome);
});
