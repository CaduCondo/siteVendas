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

// ---- detalhe, carrinho e pedido ----
const enderecoOk = { cep: '01310-100', rua: 'Av. Paulista', numero: '1000', bairro: 'Bela Vista', cidade: 'São Paulo', uf: 'SP' };
const clienteOk = { nome: 'Ana Teste', cpf: '529.982.247-25', email: 'ana@exemplo.com', celular: '55 (11) 98765-4321' };

When('eu consulto o detalhe do produto {string}', async ({ request }, chave) => {
  resposta = await request.get('/api/produtos/' + encodeURIComponent(chave));
  corpo = await resposta.json();
});

Then('o detalhe traz a comparação com as fontes {string} e {string}', async ({}, a, b) => {
  const rotulos = corpo.comparacao.map((c) => c.rotulo);
  expect(rotulos).toContain(a);
  expect(rotulos).toContain(b);
  const precos = corpo.comparacao.map((c) => c.preco);
  expect(precos).toEqual([...precos].sort((x, y) => x - y));
});

Then('o detalhe tem uma imagem padrão', async ({}) => {
  expect(corpo.imagens.length + (corpo.semImagem ? 1 : 0)).toBeGreaterThan(0);
});

Then('a resposta é {string}', async ({}, status) => {
  expect(String(resposta.status())).toBe(status);
});

When('eu confiro um carrinho com {int} unidades de {string}', async ({ request }, qtd, chave) => {
  resposta = await request.post('/api/carrinho', { data: { itens: [{ chave, qtd }] } });
  corpo = await resposta.json();
});

Then('o subtotal do carrinho é {float}', async ({}, valor) => {
  expect(corpo.subtotal).toBe(valor);
});

When('eu faço um pedido de {int} unidade de {string} pagando com o cartão {string}', async ({ request }, qtd, chave, numero) => {
  resposta = await request.post('/api/pedidos', { data: {
    itens: [{ chave, qtd }], cliente: clienteOk, endereco: enderecoOk,
    pagamento: { tipo: 'cartao', numero, validade: '12/30', cvv: '123', titular: 'ANA TESTE' },
  } });
  corpo = await resposta.json();
});

When('eu faço um pedido sem endereço', async ({ request }) => {
  resposta = await request.post('/api/pedidos', { data: { itens: [{ chave: 'coca-cola|original|2000ml', qtd: 1 }], cliente: clienteOk, endereco: {}, pagamento: { tipo: 'pix' } } });
  corpo = await resposta.json();
});

Then('o pedido está {string}', async ({}, status) => {
  expect(corpo.pedido.status).toBe(status);
});

// ---------- seções e promoções (#80, #81) ----------
When('eu consulto a API de produtos da seção {string}', async ({ request }, secao) => {
  resposta = await request.get('/api/produtos', { params: { secao } });
  corpo = await resposta.json();
});
When('eu consulto a API de promoções', async ({ request }) => {
  resposta = await request.get('/api/promocoes');
  corpo = await resposta.json();
});
Then('a resposta traz pelo menos {int} itens', async ({}, n) => { expect(corpo.length).toBeGreaterThanOrEqual(n); });
Then('nenhum item da resposta é um refrigerante', async ({}) => {
  for (const p of corpo) expect(p.nome.toLowerCase()).not.toContain('refrigerante');
});
Then('todo item da resposta tem desconto de pelo menos {int}%', async ({}, pct) => {
  for (const p of corpo) expect(p.descontoPct).toBeGreaterThanOrEqual(pct);
});

When('eu consulto a API de promoções ordenadas por reais', async ({ request }) => {
  resposta = await request.get('/api/promocoes', { params: { ordem: 'reais' } });
  corpo = await resposta.json();
});
Then('a economia dos itens da resposta vem da maior para a menor', async ({}) => {
  for (let i = 1; i < corpo.length; i++) expect(corpo[i - 1].economia).toBeGreaterThanOrEqual(corpo[i].economia);
});
