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

// ---- detalhe, carrinho e checkout ----
When('eu abro o produto {string}', async ({ page }, nome) => {
  await page.getByTestId('produto').filter({ hasText: nome }).first().getByTestId('abrir-produto').click();
});

When('eu abro o endereço do produto {string}', async ({ page }, chave) => {
  await page.goto('/produto/' + encodeURIComponent(chave));
});

Then('vejo o detalhe do produto {string} com o preço {string}', async ({ page }, nome, preco) => {
  await expect(page.getByTestId('detalhe-nome')).toHaveText(nome);
  await expect(page.getByTestId('detalhe-preco')).toHaveText(preco);
  await expect(page.getByTestId('informacoes')).toBeVisible();
});

Then('vejo a comparação de preços com pelo menos {int} fontes', async ({ page }, n) => {
  await expect(page.getByTestId('comparacao')).toBeVisible();
  expect(await page.getByTestId('linha-comparacao').count()).toBeGreaterThanOrEqual(n);
});

Then('vejo uma imagem do produto', async ({ page }) => {
  await expect(page.getByTestId('imagem-principal')).toBeVisible();
});

When('eu abro o carrinho', async ({ page }) => {
  await page.getByTestId('carrinho-link').click();
  await expect(page.getByTestId('linha-carrinho').first()).toBeVisible();
});

When('eu aumento a quantidade do primeiro item', async ({ page }) => {
  await page.getByTestId('mais').first().click();
  await expect(page.getByTestId('quantidade').first()).toHaveText('2');
});

Then('o total do carrinho é {string}', async ({ page }, texto) => {
  // O frete é uma estimativa: aqui confere só o valor dos itens.
  await expect(page.getByTestId('subtotal')).toHaveText(texto.replace(' + frete', ''));
});

When('eu removo o primeiro item', async ({ page }) => {
  await page.getByTestId('remover').first().click();
});

Then('vejo que o carrinho está vazio', async ({ page }) => {
  await expect(page.getByTestId('carrinho-vazio')).toBeVisible();
});

Given('que eu tenho {string} no carrinho', async ({ page }, nome) => {
  await page.goto('/');
  await page.getByTestId('busca').fill(nome.replace('Refrigerante ', ''));
  const card = page.getByTestId('produto').filter({ hasText: nome }).first();
  await card.getByTestId('adicionar').click();
  await expect(page.getByTestId('item-da-lista')).toHaveCount(1);
});

When('eu vou para o pagamento', async ({ page }) => {
  await page.getByTestId('carrinho-link').click();
  await page.getByTestId('ir-checkout').click();
  await expect(page.getByTestId('form-checkout')).toBeVisible();
});

const CEPS = {
  '05396220': { logradouro: 'Rua Teste da Silva', bairro: 'Jardim Teste', localidade: 'São Paulo', uf: 'SP' },
  '01310100': { logradouro: 'Avenida Paulista', bairro: 'Bela Vista', localidade: 'São Paulo', uf: 'SP' },
  '99999999': { erro: true },
};
async function simularServicoDeCep(page) {
  await page.route('https://viacep.com.br/ws/*/json/', (rota) => {
    const cep = rota.request().url().match(/ws\/(\d+)\//)[1];
    rota.fulfill({ contentType: 'application/json', body: JSON.stringify(CEPS[cep] ?? { erro: true }) });
  });
}

When('eu abro o cadastro de endereços', async ({ page }) => {
  await simularServicoDeCep(page);
  await page.getByTestId('incluir-endereco').click();
  await expect(page.getByTestId('telinha-enderecos')).toBeVisible();
});

When('eu incluo o endereço do CEP {string} com número {string}', async ({ page }, cep, numero) => {
  await page.getByTestId('campo-cep').fill(cep);
  await expect(page.getByTestId('campo-rua')).not.toHaveValue('');
  await page.getByTestId('campo-numeroCasa').fill(numero);
  await page.getByTestId('salvar-endereco').click();
});

When('eu fecho o cadastro de endereços', async ({ page }) => {
  await page.getByTestId('fechar-enderecos').click();
});

When('eu preencho meus dados e o endereço', async ({ page }) => {
  const dados = { nome: 'Ana Teste', cpf: '529.982.247-25', email: 'ana@exemplo.com', celular: '5511987654321' };
  for (const [campo, valor] of Object.entries(dados)) await page.getByTestId('campo-' + campo).fill(valor);
  await simularServicoDeCep(page);
  await page.getByTestId('incluir-endereco').click();
  await page.getByTestId('campo-cep').fill('01310100');
  await expect(page.getByTestId('campo-rua')).not.toHaveValue('');
  await page.getByTestId('campo-numeroCasa').fill('1000');
  await page.getByTestId('salvar-endereco').click();
  await page.getByTestId('fechar-enderecos').click();
});

When('eu digito {string} no campo {string}', async ({ page }, texto, campo) => {
  const input = page.getByTestId('campo-' + campo);
  await input.fill(texto);
  await input.blur();
});

When('eu digito aos poucos {string} no campo {string}', async ({ page }, texto, campo) => {
  const input = page.getByTestId('campo-' + campo);
  await input.click();
  await input.pressSequentially(texto);
});

Then('o campo {string} mostra {string}', async ({ page }, campo, valor) => {
  await expect(page.getByTestId('campo-' + campo)).toHaveValue(valor);
});

Then('o campo {string} tem o placeholder {string}', async ({ page }, campo, ph) => {
  await expect(page.getByTestId('campo-' + campo)).toHaveAttribute('placeholder', ph);
});

Then('o endereço padrão mostra {string}', async ({ page }, texto) => {
  await expect(page.getByTestId('endereco-padrao')).toContainText(texto);
});

Then('a lista de endereços tem {int} endereços', async ({ page }, n) => {
  await expect(page.getByTestId('endereco-item')).toHaveCount(n);
});

When('eu marco o endereço {int} como padrão', async ({ page }, n) => {
  await page.getByTestId('endereco-padrao-check').nth(n - 1).check();
});

Then('os campos do cartão não aparecem', async ({ page }) => {
  await expect(page.getByTestId('campos-cartao')).toBeHidden();
});

Then('os campos do cartão aparecem', async ({ page }) => {
  await expect(page.getByTestId('campos-cartao')).toBeVisible();
});

When('eu escolho pagar com Pix', async ({ page }) => {
  await page.getByTestId('tipo-pix').check();
});

When('eu escolho pagar com cartão', async ({ page }) => {
  await page.getByTestId('tipo-cartao').check();
});

When('eu pago com o cartão {string}', async ({ page }, numero) => {
  await page.getByTestId('campo-numero').fill(numero);
  await page.getByTestId('campo-titular').fill('ANA TESTE');
  await page.getByTestId('campo-validade').fill('12/30');
  await page.getByTestId('campo-cvv').fill('123');
  await page.getByTestId('pagar').click();
});

When('eu pago com Pix', async ({ page }) => {
  await page.getByTestId('tipo-pix').check();
  await page.getByTestId('pagar').click();
});

Then('vejo o pedido confirmado com um número', async ({ page }) => {
  await expect(page.getByTestId('titulo-pedido')).toHaveText('Pedido confirmado!');
  await expect(page.getByTestId('numero-pedido')).toHaveText(/^SV-[A-Z0-9]+$/);
});

Then('vejo pelo menos {int} entrega com status', async ({ page }, n) => {
  expect(await page.getByTestId('entrega-pedido').count()).toBeGreaterThanOrEqual(n);
  await expect(page.getByTestId('status-entrega').first()).not.toBeEmpty();
});

Then('o carrinho fica vazio', async ({ page }) => {
  await expect(page.getByTestId('carrinho-link')).toContainText('(0)');
});

Then('vejo a mensagem de pagamento recusado', async ({ page }) => {
  await expect(page.getByTestId('pagamento-recusado')).toContainText('recusado');
});

Then('o carrinho continua com {int} item', async ({ page }, n) => {
  await expect(page.getByTestId('carrinho-link')).toContainText(`(${n})`);
});

Then('vejo o pedido aguardando pagamento com um código Pix', async ({ page }) => {
  await expect(page.getByTestId('titulo-pedido')).toHaveText('Pedido aguardando pagamento');
  await expect(page.getByTestId('codigo-pix')).toContainText('PIX-SIMULADO');
});

Then('vejo o erro {string} no campo {string}', async ({ page }, msg, campo) => {
  await expect(page.locator(`[data-erro="${campo}"]`).first()).toHaveText(msg);
});

// ---- carrinho: foto, valores e lixeira (#66, #67) ----
When('eu clico em continuar comprando', async ({ page }) => {
  await page.getByTestId('continuar-comprando').click();
  await expect(page.getByTestId('busca')).toBeVisible();
});

Then('o carrinho tem {int} linhas', async ({ page }, n) => {
  await expect(page.getByTestId('linha-carrinho')).toHaveCount(n);
});

Then('vejo a foto do primeiro item', async ({ page }) => {
  await expect(page.getByTestId('foto-carrinho').first()).toBeVisible();
});

Then('o valor unitário é {string} e o valor total é {string}', async ({ page }, unit, total) => {
  await expect(page.getByTestId('valor-unitario').first()).toHaveText(unit);
  await expect(page.getByTestId('subtotal-item').first()).toHaveText(total);
});

Then('a lixeira fica à esquerda do botão de diminuir', async ({ page }) => {
  const lixeira = await page.getByTestId('remover').first().boundingBox();
  const menos = await page.getByTestId('menos').first().boundingBox();
  expect(lixeira.x + lixeira.width).toBeLessThanOrEqual(menos.x + 1);
});
