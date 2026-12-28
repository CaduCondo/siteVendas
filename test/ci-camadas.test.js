import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { criarCamada, gravarCamada, lerCamadas, reprova, dentroDoLimite, medirCamada } from '../tools/ci/camadas.js';
import { compararCamadas, secaoCamadas, entradaHistorico, montarRelatorio } from '../tools/ci/relatar.js';

const base = { id: 'carga', nome: 'Carga', icone: '⚡', status: 'passou', resumo: 'ok' };

test('criarCamada recusa id e status inválidos', () => {
  assert.throws(() => criarCamada({ ...base, id: 'Carga Ruim' }), /id de camada/);
  assert.throws(() => criarCamada({ ...base, status: 'talvez' }), /status/);
  assert.equal(criarCamada(base).versao, 1);
});

test('gravar e ler camadas; arquivo estranho ou de outra versão é ignorado', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'camadas-'));
  gravarCamada(criarCamada(base), dir);
  fs.writeFileSync(path.join(dir, 'lixo.json'), '{nao é json');
  fs.writeFileSync(path.join(dir, 'velha.json'), JSON.stringify({ versao: 99, status: 'passou' }));
  const lidas = lerCamadas(dir);
  assert.equal(lidas.length, 1);
  assert.equal(lidas[0].id, 'carga');
  assert.deepEqual(lerCamadas(path.join(dir, 'nao-existe')), []);
});

test('só "falhou" reprova; aviso e pulado não', () => {
  assert.equal(reprova({ status: 'falhou' }), true);
  for (const s of ['passou', 'aviso', 'pulado']) assert.equal(reprova({ status: s }), false);
});

test('limite: "menor" vale até o limite, "maior" vale a partir dele', () => {
  assert.equal(dentroDoLimite({ valor: 100, limite: 100 }), true);
  assert.equal(dentroDoLimite({ valor: 101, limite: 100 }), false);
  assert.equal(dentroDoLimite({ valor: 70, limite: 70, melhor: 'maior' }), true);
  assert.equal(dentroDoLimite({ valor: 69, limite: 70, melhor: 'maior' }), false);
  assert.equal(dentroDoLimite({ valor: 5 }), true);
});

test('camada que lança erro vira "falhou" com o erro (nunca some em silêncio)', async () => {
  const c = await medirCamada(base, async () => { throw new Error('boom'); });
  assert.equal(c.status, 'falhou');
  assert.match(c.resumo, /boom/);
});

test('comparar camadas: piorou/melhorou conforme a direção da medida; menos de 10% é ignorado', () => {
  const camadas = [criarCamada({ ...base, metricas: [
    { nome: 'p95', valor: 150, melhor: 'menor' }, { nome: 'rps', valor: 300, melhor: 'maior' }, { nome: 'p50', valor: 104, melhor: 'menor' }, { nome: 'novo', valor: 1 }] })];
  const anterior = { camadas: { carga: { metricas: { p95: 100, rps: 200, p50: 100 } } } };
  const d = compararCamadas(camadas, anterior);
  assert.deepEqual(d.map((x) => [x.metrica, x.piorou]), [['p95', true], ['rps', false]]);
  assert.deepEqual(compararCamadas(camadas, null), []);
});

test('o relatório mostra camadas, limites, achados e reprova quando uma camada falha', () => {
  const camadas = [
    criarCamada({ ...base, metricas: [{ nome: 'p95', valor: 300, unidade: 'ms', limite: 250, melhor: 'menor' }], status: 'falhou', achados: [{ severidade: 'alta', titulo: 'p95 acima', detalhe: '300ms' }] }),
    criarCamada({ id: 'seguranca', nome: 'Segurança', icone: '🛡️', status: 'aviso', resumo: '4 moderadas' }),
  ];
  const md = secaoCamadas(camadas, null).join('\n');
  assert.match(md, /Camadas de teste/);
  assert.match(md, /❌ falhou/);
  assert.match(md, /⚠️ aviso/);
  assert.match(md, /≤ 250ms \| ❌/);
  assert.match(md, /\[alta\] p95 acima — 300ms/);
  const atual = entradaHistorico({ run: 1, sha: 'abc', data: 'x', passou: false, etapas: {}, total: 0, cenarios: [], camadas });
  assert.equal(atual.camadas.carga.metricas.p95, 300);
  const rel = montarRelatorio({ branch: 'develop', sha: 'abcdef1', jobs: {}, cenarios: [], historico: [atual], atual, camadas });
  assert.match(rel, /1 de 2 camadas de teste ok/);
  assert.match(rel, /reprovaram: Carga/);
});
