// Camada SEGURANÇA (#90): cabeçalhos, entradas maliciosas, métodos errados, corpo gigante, arquivos que não podem abrir (OWASP básico).
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { CABECALHOS_SEGURANCA } from '../src/seguranca.js';

let base, proc;
before(async () => {
  if (process.env.BASE_URL) { base = process.env.BASE_URL.replace(/\/$/, ''); return; }
  const porta = String(3900 + Math.floor(Math.random() * 100));
  proc = spawn(process.execPath, ['src/servidor.js'], { env: { ...process.env, PORT: porta }, stdio: 'ignore' });
  base = `http://localhost:${porta}`;
  for (let i = 0; i < 50; i++) { try { if ((await fetch(base + '/api/secoes')).ok) return; } catch { await new Promise((r) => setTimeout(r, 100)); } }
});
after(() => proc?.kill());

test('A05 cabeçalhos de segurança presentes na página e na API', async () => {
  for (const rota of ['/', '/api/produtos']) {
    const r = await fetch(base + rota);
    for (const [k, v] of Object.entries(CABECALHOS_SEGURANCA)) assert.equal(r.headers.get(k), v, `${rota}: cabeçalho ${k}`);
    assert.equal(r.headers.get('x-powered-by'), null, 'não deve contar a tecnologia do servidor');
  }
});

test('A03 injeção: entradas maliciosas na busca não dão erro 500 nem voltam sem tratamento', async () => {
  const ataques = ["' OR 1=1 --", '<script>alert(1)</script>', '../../etc/passwd', '${7*7}', '{{7*7}}', '%00', 'a'.repeat(5000), '"; DROP TABLE produtos; --', '__proto__', 'constructor'];
  for (const a of ataques) {
    for (const rota of [`/api/produtos?q=${encodeURIComponent(a)}`, `/api/produtos?ordem=${encodeURIComponent(a)}`, `/api/produtos?secao=${encodeURIComponent(a)}`, `/api/produto?chave=${encodeURIComponent(a)}`]) {
      const r = await fetch(base + rota);
      assert.ok(r.status < 500, `${rota.slice(0, 60)} deu ${r.status}`);
      const texto = await r.text();
      assert.ok(!texto.includes('<script>alert(1)</script>'), 'devolveu o script sem tratar');
      assert.ok(!/root:|node_modules|at .*\.js:\d+/.test(texto), 'vazou arquivo ou pilha de erro');
    }
  }
});

test('A01 acesso a arquivos: só a página e o validacao.js abrem; código e dados não', async () => {
  for (const rota of ['/data/ofertas-amostra.json', '/package.json', '/src/servidor.js', '/.env', '/.git/config', '/../package.json', '/%2e%2e/package.json', '/node_modules/', '/tools/ci/relatar.js', '/CLAUDE.md']) {
    const r = await fetch(base + rota);
    assert.ok([404, 400, 403].includes(r.status) || (r.headers.get('content-type') || '').includes('text/html'), `${rota} respondeu ${r.status}`);
    const t = await r.text();
    assert.ok(!t.includes('"ofertas"') && !t.includes('"dependencies"') && !t.includes('createServer'), `${rota} entregou arquivo interno`);
  }
});

test('A04/A08 corpo malformado, gigante e métodos inesperados são recusados sem derrubar', async () => {
  const j = { 'content-type': 'application/json' };
  assert.equal((await fetch(base + '/api/carrinho', { method: 'POST', headers: j, body: '{quebrado' })).status, 400);
  assert.equal((await fetch(base + '/api/carrinho', { method: 'POST', headers: j, body: JSON.stringify({ itens: 'x'.repeat(200_000) }) })).status, 400);
  for (const rota of ['/api/produtos', '/api/secoes', '/api/promocoes']) {
    for (const metodo of ['POST', 'PUT', 'DELETE']) {
      const r = await fetch(base + rota, { method: metodo, headers: j, body: '{}' });
      assert.ok(r.status >= 400 && r.status < 500, `${metodo} ${rota} deu ${r.status}`);
    }
  }
  assert.ok((await fetch(base + '/api/carrinho')).status >= 400);   // GET onde só vale POST
  const vivo = await fetch(base + '/api/secoes');
  assert.equal(vivo.status, 200, 'o servidor precisa continuar vivo depois dos ataques');
});

test('A08 carrinho e pedido: quantidade/preço absurdos não passam (preço vem do servidor)', async () => {
  const j = { 'content-type': 'application/json' };
  const [um] = await (await fetch(base + '/api/produtos')).json();
  for (const qtd of [-5, 0, 1e9, 'abc', null, NaN, 3.7]) {
    const r = await fetch(base + '/api/carrinho', { method: 'POST', headers: j, body: JSON.stringify({ itens: [{ chave: um.chave, qtd, preco: 0.01, precoVisto: 0.01 }] }) });
    assert.equal(r.status, 200);
    const c = await r.json();
    for (const i of c.itens.filter((x) => !x.indisponivel)) { assert.equal(i.preco, um.preco); assert.ok(i.qtd >= 1 && i.qtd <= 99); }
    assert.ok(c.total >= 0);
  }
});

test('A02/A09 pedido sem dados válidos é recusado e a resposta não mostra pilha de erro', async () => {
  const r = await fetch(base + '/api/pedidos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cliente: { nome: '<img src=x onerror=alert(1)>' }, itens: [] }) });
  assert.ok(r.status >= 400 && r.status < 500, `deu ${r.status}`);
  const t = await r.text();
  assert.ok(!/at .*\.js:\d+|node:internal/.test(t));
});
