// Roda arquivos do node:test e grava o resultado como camada do relatório (formato em docs/relatorio-ci.md).
// Uso: node tools/qualidade/rodar-teste.js <id> "<nome>" <icone> <arquivo...>
import { spawnSync } from 'node:child_process';
import { criarCamada, gravarCamada } from '../ci/camadas.js';

const [id, nome, icone, ...arquivos] = process.argv.slice(2);
const t = Date.now();
const r = spawnSync(process.execPath, ['--test', ...arquivos], { encoding: 'utf8', env: process.env });
const saida = `${r.stdout || ''}\n${r.stderr || ''}`;
const num = (k) => Number((saida.match(new RegExp(`^# ${k} (\\d+)`, 'm')) || [])[1] || 0);
const total = num('tests'); const falhas = num('fail');
const reprovados = [...saida.matchAll(/^not ok \d+ - (.+)$/gm)].map((m) => m[1]);
const achados = reprovados.map((titulo) => {
  const i = saida.indexOf(`not ok`, saida.indexOf(titulo) - 10);
  const erro = (saida.slice(i).match(/error: '?(.+?)'?\n/) || [])[1] || '';
  return { severidade: 'alta', titulo, detalhe: erro.slice(0, 300) };
});
const ok = r.status === 0 && total > 0 && falhas === 0;
const camada = criarCamada({
  id, nome, icone, status: ok ? 'passou' : 'falhou',
  resumo: total ? `${total - falhas} de ${total} verificações passaram` : 'nenhum teste rodou',
  metricas: [{ nome: 'verificações', valor: total, unidade: '' }, { nome: 'falhas', valor: falhas, unidade: '', limite: 0, melhor: 'menor' }],
  achados, duracaoSeg: Math.round((Date.now() - t) / 100) / 10,
});
gravarCamada(camada);
console.log(`${camada.icone} ${camada.nome}: ${camada.resumo}`);
process.exit(ok ? 0 : 1);
