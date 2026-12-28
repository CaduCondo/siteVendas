// Camada CONTRATO (#91): o formato de cada rota da API e a regra "o cliente nunca vê a loja" em TODA resposta.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { LOJAS } from '../src/lojas.js';

let base, proc;
before(async () => {
  if (process.env.BASE_URL) { base = process.env.BASE_URL.replace(/\/$/, ''); return; }
  const porta = String(3800 + Math.floor(Math.random() * 100));
  proc = spawn(process.execPath, ['src/servidor.js'], { env: { ...process.env, PORT: porta }, stdio: 'ignore' });
  base = `http://localhost:${porta}`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/api/secoes')).ok) return; } catch { await new Promise((r) => setTimeout(r, 100)); } }
});
after(() => proc?.kill());

const get = async (p) => { const r = await fetch(base + p); return { r, texto: await r.text() }; };
const tipos = (v, esq, caminho = '$') => {
  // esq: { campo: 'string'|'number'|'boolean'|'array'|'object'|'string?'|'number?' }
  for (const [campo, tipo] of Object.entries(esq)) {
    const opcional = tipo.endsWith('?'); const t = tipo.replace('?', '');
    const val = v[campo];
    if (val == null) { assert.ok(opcional, `${caminho}.${campo} faltando`); continue; }
    const real = Array.isArray(val) ? 'array' : typeof val;
    assert.equal(real, t, `${caminho}.${campo}: esperado ${t}, veio ${real}`);
  }
};
const PRODUTO = { chave: 'string', nome: 'string', preco: 'number', economia: 'number', comparacao: 'array', lojasComparadas: 'number', imagens: 'array', semImagem: 'boolean', quantidadeMinima: 'number', precoDoPack: 'number', medida: 'object?' };

test('GET /api/produtos: lista de produtos no formato combinado', async () => {
  const { r, texto } = await get('/api/produtos');
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type'), /application\/json/);
  const lista = JSON.parse(texto);
  assert.ok(Array.isArray(lista) && lista.length > 0, 'catálogo vazio');
  for (const p of lista) {
    tipos(p, PRODUTO, p.chave);
    assert.ok(p.preco > 0, `${p.chave}: preço inválido`);
    assert.ok(p.lojasComparadas >= 1);
    for (const c of p.comparacao) { tipos(c, { rotulo: 'string', preco: 'number', diferenca: 'number' }, p.chave); assert.ok(c.preco >= p.preco, `${p.chave}: o menor preço não é o primeiro`); }
  }
  assert.equal(new Set(lista.map((p) => p.chave)).size, lista.length, 'chave repetida');
});

test('GET /api/produtos?q= e ?secao= filtram; ordem inválida não derruba', async () => {
  const todos = JSON.parse((await get('/api/produtos')).texto);
  const arroz = JSON.parse((await get('/api/produtos?q=arroz')).texto);
  assert.ok(arroz.length > 0 && arroz.length < todos.length);
  assert.ok(arroz.every((p) => /arroz/i.test(p.nome)));
  const sem = JSON.parse((await get('/api/produtos?q=zzzxxxnaoexiste')).texto);
  assert.deepEqual(sem, []);
  assert.equal((await get('/api/produtos?ordem=__proto__')).r.status, 200);
});

test('GET /api/secoes e /api/promocoes: formato', async () => {
  const secoes = JSON.parse((await get('/api/secoes')).texto);
  assert.equal(secoes.length, 8);
  for (const s of secoes) tipos(s, { id: 'string', nome: 'string', produtos: 'number' });
  const promos = JSON.parse((await get('/api/promocoes')).texto);
  assert.ok(Array.isArray(promos));
  for (const p of promos) tipos(p, { ...PRODUTO, descontoPct: 'number' });
});

test('GET /api/produto?chave= devolve um produto; chave inexistente dá 404 com erro', async () => {
  const [um] = JSON.parse((await get('/api/produtos')).texto);
  const { r, texto } = await get('/api/produto?chave=' + encodeURIComponent(um.chave));
  assert.equal(r.status, 200);
  assert.equal(JSON.parse(texto).chave, um.chave);
  const nada = await get('/api/produto?chave=nao-existe');
  assert.equal(nada.r.status, 404);
  tipos(JSON.parse(nada.texto), { erro: 'string' });
});

test('POST /api/carrinho: formato da resposta e preço sempre conferido no servidor', async () => {
  const [um] = JSON.parse((await get('/api/produtos')).texto);
  const r = await fetch(base + '/api/carrinho', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ itens: [{ chave: um.chave, qtd: 2, precoVisto: 0.01 }] }) });
  assert.equal(r.status, 200);
  const c = await r.json();
  tipos(c, { itens: 'array', entregas: 'array', subtotal: 'number', frete: 'number', total: 'number', avisos: 'array', freteSimulado: 'boolean' });
  assert.equal(c.itens[0].preco, um.preco, 'o servidor deve usar o preço dele, não o da tela');
  assert.ok(c.avisos.some((a) => /preço mudou/.test(a)));
  assert.ok(Math.abs(c.total - (c.subtotal + c.frete)) < 0.005);
});

test('REGRA DO NEGÓCIO: nenhuma resposta pública cita loja, site ou campo interno', async () => {
  const proibidos = Object.values(LOJAS).flatMap((l) => [l.nome, new URL(l.site).hostname.replace(/^www\./, '')]);
  proibidos.push(...Object.keys(LOJAS));
  const rotas = ['/api/produtos', '/api/promocoes', '/api/secoes', '/api/produtos?q=arroz', '/api/produtos?q=coca'];
  const [um] = JSON.parse((await get('/api/produtos')).texto);
  rotas.push('/api/produto?chave=' + encodeURIComponent(um.chave));
  for (const rota of rotas) {
    const { texto } = await get(rota);
    const baixo = texto.toLowerCase();
    for (const p of proibidos) assert.ok(!baixo.includes(p.toLowerCase()), `${rota} vazou "${p}"`);
    assert.ok(!/"_interno"|"loja"|"url"|"ean"/.test(texto), `${rota} vazou campo interno`);
  }
});
