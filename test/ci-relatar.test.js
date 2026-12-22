import test from 'node:test';
import assert from 'node:assert/strict';
import { lerCenarios, entradaHistorico, guardarNoHistorico, comparar, difTexto, montarRelatorio, assunto } from '../tools/ci/relatar.js';

const spec = (title, status, duration, projectName = 'web', extra = {}) => ({
  title, ok: status === 'expected', tests: [{ projectName, status, results: [{ duration, ...extra }] }],
});
const resultado = { suites: [{ title: 'x.feature', specs: [spec('Buscar', 'expected', 1200), spec('Quebrou', 'unexpected', 800, 'api', { error: { message: 'esperado 1, veio 2' } }), spec('Pulado', 'skipped', 0)] }] };

test('#61 lê cenários: passou, falhou e pulado (pulado não conta como passou)', () => {
  const c = lerCenarios(resultado);
  assert.deepEqual(c.map((x) => x.ok), [true, false, false]);
  assert.match(c[1].erro, /esperado 1/);
});

test('#61 histórico guarda só as últimas 5', () => {
  let h = [];
  for (let i = 1; i <= 7; i++) h = guardarNoHistorico(h, { run: String(i) });
  assert.deepEqual(h.map((x) => x.run), ['3', '4', '5', '6', '7']);
});

test('#61 compara com a anterior: mais lento, mais rápido e igual', () => {
  const ant = { run: '1', total: 100, etapas: { bdd: 100 }, tempos: { 'web|A': 1000, 'web|B': 5000, 'web|C': 2000 } };
  const atual = { run: '2', total: 130, etapas: { bdd: 130 }, tempos: { 'web|A': 3000, 'web|B': 2000, 'web|C': 2100 } };
  const c = comparar([ant, atual], atual);
  assert.deepEqual(c.ficaramLentos.map((x) => x.chave), ['web|A']);
  assert.deepEqual(c.ficaramRapidos.map((x) => x.chave), ['web|B']);
  assert.match(difTexto(c.total), /mais lento/);
  assert.equal(difTexto({ seg: 0.2, pct: 1 }, true), '= igual');
});

test('#61 relatório mostra falha e o resultado no título', () => {
  const cenarios = lerCenarios(resultado);
  const atual = entradaHistorico({ run: 9, numero: 9, sha: 'abcdef123', data: 'd', passou: false, etapas: { bdd: 40 }, total: 40, cenarios });
  const md = montarRelatorio({ branch: 'main', sha: 'abcdef123', jobs: { bdd: 'failure' }, cenarios, historico: [atual], atual });
  assert.match(md, /❌ siteVendas - PROD - FALHOU/);
  assert.match(md, /Cenários que falharam/);
  assert.equal(assunto('develop', true), '✅ siteVendas - DEV - PASSOU');
});
