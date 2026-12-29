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
  await expect(page.getByTestId('quantidade').first()).toHaveValue('2');
});

When('eu diminuo a quantidade do primeiro item', async ({ page }) => {
  await page.getByTestId('menos').first().click();
  await expect(page.getByTestId('quantidade').first()).toHaveValue('1');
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
  await page.getByTestId('campo-nomeEndereco').fill('Casa');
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
  await page.getByTestId('campo-nomeEndereco').fill('Casa');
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
  await page.getByTestId('endereco-item').nth(n - 1).click();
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

When('eu pago com o cartão {string} e peço para guardar os dados', async ({ page }, numero) => {
  await page.getByTestId('campo-numero').fill(numero);
  await page.getByTestId('campo-titular').fill('ANA TESTE');
  await page.getByTestId('campo-validade').fill('12/30');
  await page.getByTestId('campo-cvv').fill('123');
  await page.getByTestId('guardar-cartao').check();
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

Then('com 1 unidade o botão de diminuir vira lixeira', async ({ page }) => {
  await expect(page.getByTestId('remover').first()).toBeVisible();
  await expect(page.getByTestId('menos')).toHaveCount(0);
});

Then('com mais de 1 unidade aparece o botão de diminuir e não a lixeira', async ({ page }) => {
  await expect(page.getByTestId('menos').first()).toBeVisible();
  await expect(page.getByTestId('remover')).toHaveCount(0);
});

// ---------- endereços (#77) ----------
When('eu incluo o endereço {string} do CEP {string} com número {string}', async ({ page }, nome, cep, numero) => {
  await page.getByTestId('campo-nomeEndereco').fill(nome);
  await page.getByTestId('campo-cep').fill(cep);
  await expect(page.getByTestId('campo-rua')).not.toHaveValue('');
  await page.getByTestId('campo-numeroCasa').fill(numero);
  await page.getByTestId('salvar-endereco').click();
});

When('eu tento salvar um endereço do CEP {string} com número {string} sem nome', async ({ page }, cep, numero) => {
  await page.getByTestId('campo-cep').fill(cep);
  await expect(page.getByTestId('campo-rua')).not.toHaveValue('');
  await page.getByTestId('campo-numeroCasa').fill(numero);
  await page.getByTestId('salvar-endereco').click();
});

const linhaEndereco = (page, nome) => page.getByTestId('endereco-item').filter({ has: page.getByTestId('endereco-nome').filter({ hasText: nome }) });

When('eu clico no endereço {string}', async ({ page }, nome) => {
  await linhaEndereco(page, nome).click();
});
Then('o endereço {string} é o padrão', async ({ page }, nome) => {
  await expect(linhaEndereco(page, nome)).toHaveAttribute('data-padrao', 'true');
});
Then('o endereço {string} não é o padrão', async ({ page }, nome) => {
  await expect(linhaEndereco(page, nome)).toHaveAttribute('data-padrao', 'false');
});
Then('a cor do endereço {string} é diferente da cor do endereço {string}', async ({ page }, a, b) => {
  const cor = (n) => linhaEndereco(page, n).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await cor(a)).not.toBe(await cor(b));
});
When('eu clico em editar no endereço {string}', async ({ page }, nome) => {
  await linhaEndereco(page, nome).getByTestId('editar-endereco').click();
});
When('eu troco o nome do endereço para {string} e salvo', async ({ page }, nome) => {
  await page.getByTestId('campo-nomeEndereco').fill(nome);
  await page.getByTestId('salvar-endereco').click();
});
When('eu excluo o endereço {string}', async ({ page }, nome) => {
  await linhaEndereco(page, nome).getByTestId('excluir-endereco').click();
});
Then('a lista de endereços mostra {string}', async ({ page }, nome) => {
  await expect(linhaEndereco(page, nome)).toHaveCount(1);
});
Then('só o cadastro de endereços rola, a página de trás fica parada', async ({ page }) => {
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
});
Then('a página volta a rolar normalmente', async ({ page }) => {
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden');
});

// ---------- quantidade (#78) ----------
When('eu abro o primeiro produto da lista', async ({ page }) => {
  await page.getByTestId('produto').first().getByTestId('abrir-produto').click();
  await expect(page.getByTestId('detalhe-nome')).toBeVisible();
});
Then('o campo de quantidade mostra {string}', async ({ page }, v) => {
  await expect(page.getByTestId('quantidade').first()).toHaveValue(v);
});
When('eu clico em mais na quantidade', async ({ page }) => { await page.getByTestId('mais').first().click(); });
When('eu clico em menos na quantidade', async ({ page }) => { await page.getByTestId('menos').first().click(); });
When('eu digito {string} na quantidade', async ({ page }, v) => {
  const c = page.getByTestId('quantidade').first();
  await c.fill(v);
  await c.blur();
});
When('eu clico em adicionar ao carrinho no detalhe', async ({ page }) => {
  await page.getByTestId('adicionar-detalhe').click();
  await expect(page.getByTestId('linha-carrinho').first()).toBeVisible();
});
When('eu clico na lixeira do primeiro item', async ({ page }) => { await page.getByTestId('remover').first().click(); });
Then('o valor total do primeiro item é {string}', async ({ page }, v) => {
  await expect(page.getByTestId('subtotal-item').first()).toHaveText(v);
});
Then('o total da lista é de {string} na lateral', async ({ page }, v) => {
  await expect(page.getByTestId('total')).toHaveText(v);
});
Then('a lista lateral mostra a quantidade {string}', async ({ page }, v) => {
  await expect(page.getByTestId('item-da-lista').first().getByTestId('quantidade')).toHaveValue(v);
});

// ---------- cartões salvos (#79) ----------
Given('que eu tenho os cartões salvos {string} e {string}', async ({ page }, a, b) => {
  const mk = (n, i) => ({ id: 'c' + i, numero: n, titular: i === 1 ? 'ANA TESTE' : 'BIA TESTE', validade: '12/30', final: n.replace(/\D/g, '').slice(-4) });
  await page.addInitScript((lista) => { if (!localStorage.getItem('sv_cartoes')) localStorage.setItem('sv_cartoes', JSON.stringify(lista)); }, [mk(a, 1), mk(b, 2)]);
});
When('eu faço outra compra com {string}', async ({ page }, nome) => {
  await page.goto('/');
  await expect(page.getByTestId('produto').first()).toBeVisible();
  await page.getByTestId('busca').fill(nome.replace('Refrigerante ', ''));
  await page.getByTestId('produto').filter({ hasText: nome }).first().getByTestId('adicionar').click();
  await page.getByTestId('carrinho-link').click();
  await page.getByTestId('ir-checkout').click();
  await expect(page.getByTestId('form-checkout')).toBeVisible();
});
Then('vejo {int} cartão salvo para escolher', async ({ page }, n) => {
  await expect(page.getByTestId('cartao-salvo')).toHaveCount(n);
});
When('eu escolho o cartão salvo {int}', async ({ page }, n) => {
  await page.getByTestId('cartao-salvo').nth(n - 1).locator('input[type=radio]').check();
});
Then('os campos do cartão não são oferecidos para guardar', async ({ page }) => {
  await expect(page.getByTestId('cartoes-salvos')).toBeHidden();
});
Then('o campo {string} está vazio', async ({ page }, campo) => {
  await expect(page.getByTestId('campo-' + campo)).toHaveValue('');
});
Then('os campos do cartão usam o preenchimento de cartão do navegador', async ({ page }) => {
  await expect(page.getByTestId('campo-numero')).toHaveAttribute('autocomplete', 'cc-number');
  await expect(page.getByTestId('campo-numero')).toHaveAttribute('form', 'form-cartao');
  await expect(page.getByTestId('campo-celular')).not.toHaveAttribute('form', 'form-cartao');
});

// ---------- menu e promoções (#80, #81) ----------
Then('não há botões de sugestão abaixo da busca', async ({ page }) => {
  await expect(page.locator('.chip')).toHaveCount(0);
});
When('eu abro o menu de seções', async ({ page }) => {
  await page.getByTestId('menu-hamburguer').click();
  await expect(page.getByTestId('menu-secoes')).toBeVisible();
});
Then('o menu mostra as seções {string}, {string} e {string}', async ({ page }, a, b, c) => {
  for (const n of [a, b, c]) await expect(page.getByTestId('menu-secoes')).toContainText(n);
});
When('eu escolho a seção {string}', async ({ page }, nome) => {
  await page.getByTestId('menu-secoes').getByRole('link', { name: new RegExp(nome) }).click();
});
Then('vejo o título da seção {string}', async ({ page }, nome) => {
  await expect(page.getByTestId('titulo-secao')).toHaveText(nome);
});
Then('nenhum produto da lista é um refrigerante', async ({ page }) => {
  await expect(page.getByTestId('produto').first()).toBeVisible();
  for (const n of await page.getByTestId('produto').locator('.nome').allTextContents()) expect(n.toLowerCase()).not.toContain('refrigerante');
});
Then('vejo banners de promoção com desconto', async ({ page }) => {
  await expect(page.getByTestId('banner-promocao').first()).toBeVisible();
  expect(await page.getByTestId('banner-promocao').first().textContent()).toMatch(/-\d+%/);
});
When('eu clico no primeiro banner de promoção', async ({ page }) => {
  await page.getByTestId('banner-promocao').first().click();
  await expect(page.getByTestId('detalhe-nome')).toBeVisible();
});
Then('os banners de promoção não aparecem', async ({ page }) => {
  await expect(page.getByTestId('promocoes')).toBeHidden();
});

Then('vejo a faixa de banners {string} e a faixa {string}', async ({ page }, a, b) => {
  await expect(page.getByTestId('faixa-' + a)).toBeVisible();
  await expect(page.getByTestId('faixa-' + b)).toBeVisible();
});
Then('a lista da home mostra no máximo {int} produtos', async ({ page }, n) => {
  expect(await page.getByTestId('produto').count()).toBeLessThanOrEqual(n);
});
When('eu clico em {string}', async ({ page }, texto) => {
  await page.getByRole('button', { name: new RegExp(texto) }).click();
});
Then('a lista mostra mais de {int} produtos', async ({ page }, n) => {
  await expect.poll(() => page.getByTestId('produto').count()).toBeGreaterThan(n);
});

Given('os banners de promoção carregaram', async ({ page }) => {
  await expect(page.getByTestId('faixa-pct')).toBeVisible();
  await expect(page.getByTestId('faixa-reais')).toBeVisible();
});
Then('os banners rolam só dentro da faixa', async ({ page }) => {
  const r = await page.getByTestId('faixa-pct').evaluate((el) => ({ rolaDentro: el.scrollWidth > el.clientWidth, largura: el.getBoundingClientRect().width, tela: document.documentElement.clientWidth }));
  expect(r.rolaDentro).toBe(true);
  expect(r.largura).toBeLessThanOrEqual(r.tela);
});
