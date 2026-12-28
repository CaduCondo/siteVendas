// Camada ESTABILIDADE (#94): repete os testes unitários e o BDD de API várias vezes; teste que ora passa e ora falha é "instável" (flaky).
// Uso: node tools/qualidade/estabilidade.js [repeticoes]  (padrão 5)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { gravarCamada, medirCamada } from '../ci/camadas.js';

const N = Number(process.argv[2] || process.env.ESTABILIDADE_REPETICOES || 5);
const arquivos = fs.readdirSync('test').filter((f) => f.endsWith('.test.js')).map((f) => `test/${f}`);
const camada = await medirCamada({ id: 'estabilidade', nome: 'Estabilidade (testes instáveis)', icone: '🔁' }, async () => {
  const resultados = new Map();   // nome do teste -> [true/false por rodada]
  for (let i = 0; i < N; i++) {
    const r = spawnSync(process.execPath, ['--test', ...arquivos], { encoding: 'utf8' });
    const saida = (r.stdout || '') + (r.stderr || '');
    for (const m of saida.matchAll(/^(not ok|ok) \d+ - (.+)$/gm)) {
      const lista = resultados.get(m[2]) || []; lista.push(m[1] === 'ok'); resultados.set(m[2], lista);
    }
  }
  // BDD de API repetido: qualquer falha numa repetição já é sinal de instabilidade (a rodada normal do CI passa).
  const bdd = spawnSync('npx', ['playwright', 'test', '--project=api', `--repeat-each=${Math.max(2, Math.ceil(N / 2))}`, '--reporter=dot'], { encoding: 'utf8', env: { ...process.env, CI: 'true' } });
  const instaveis0 = bdd.status === 0 ? [] : [['BDD de API repetido', [true, false]]];
  const instaveis = [...instaveis0, ...[...resultados].filter(([, v]) => v.includes(true) && v.includes(false))];
  const sempreFalha = [...resultados].filter(([, v]) => v.length && v.every((x) => !x));
  return {
    status: instaveis.length || sempreFalha.length ? 'falhou' : 'passou',
    resumo: `${resultados.size} testes rodados ${N} vezes: ${instaveis.length} instável(is), ${sempreFalha.length} sempre falhando`,
    metricas: [{ nome: 'testes instáveis', valor: instaveis.length, unidade: '', limite: 0, melhor: 'menor' }, { nome: 'repetições', valor: N, unidade: 'x' }],
    achados: [...instaveis.map(([t, v]) => ({ severidade: 'alta', titulo: `Instável: ${t}`, detalhe: `passou ${v.filter(Boolean).length} de ${v.length} vezes` })), ...sempreFalha.map(([t]) => ({ severidade: 'alta', titulo: `Falha sempre: ${t}` }))],
  };
});
gravarCamada(camada);
console.log(`${camada.icone} ${camada.nome}: ${camada.status} · ${camada.resumo}`);
process.exit(camada.status === 'falhou' ? 1 : 0);
