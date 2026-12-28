import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CABECALHOS_SEGURANCA } from '../src/seguranca.js';

test('vercel.json envia os mesmos cabeçalhos de segurança do servidor local (produção = local)', () => {
  const v = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  const regra = v.headers.find((h) => h.source === '/(.*)');
  const naVercel = Object.fromEntries(regra.headers.map((h) => [h.key, h.value]));
  assert.deepEqual(naVercel, CABECALHOS_SEGURANCA);
});

test('a política de conteúdo bloqueia ser embutido em outro site e restringe origens', () => {
  const csp = CABECALHOS_SEGURANCA['content-security-policy'];
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /default-src 'self'/);
  assert.doesNotMatch(csp, /script-src[^;]*\*/);   // sem curinga em script
});
