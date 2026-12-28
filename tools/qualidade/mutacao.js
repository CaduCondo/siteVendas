// Camada MUTAÇÃO (#88): estraga o código de propósito (Stryker) e confere se os testes percebem.
// Nota = % de "defeitos plantados" que algum teste pegou. Uso: node tools/qualidade/mutacao.js [--ler]  (--ler só converte o último resultado)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { gravarCamada, medirCamada } from '../ci/camadas.js';

const ARQ = 'relatorio-mutacao/mutacao.json';
const LIMITE = Number(process.env.MUTACAO_MINIMA || 65);   // % mínimo para passar; sobe com o tempo (ver docs/auditoria-testes.md)

export function notas(relatorio) {
  const porArquivo = {}; let mortos = 0; let total = 0;
  for (const [arq, info] of Object.entries(relatorio.files)) {
    const ms = info.mutants.filter((m) => !['Ignored', 'CompileError', 'RuntimeError'].includes(m.status));
    const m = ms.filter((x) => ['Killed', 'Timeout'].includes(x.status)).length;
    porArquivo[arq] = { mortos: m, total: ms.length, nota: ms.length ? (m / ms.length) * 100 : 100 };
    mortos += m; total += ms.length;
  }
  return { porArquivo, mortos, total, nota: total ? (mortos / total) * 100 : 0 };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const camada = await medirCamada({ id: 'mutacao', nome: 'Mutação (os testes pegam defeitos?)', icone: '🧬' }, async () => {
    if (!process.argv.includes('--ler')) spawnSync('npx', ['stryker', 'run'], { stdio: 'inherit' });
    const n = notas(JSON.parse(fs.readFileSync(ARQ, 'utf8')));
    const fracos = Object.entries(n.porArquivo).filter(([, v]) => v.nota < LIMITE).sort((a, b) => a[1].nota - b[1].nota);
    return {
      status: n.nota >= LIMITE ? (fracos.length ? 'aviso' : 'passou') : 'falhou',
      resumo: `${n.mortos} de ${n.total} defeitos plantados foram pegos (${n.nota.toFixed(1)}%; mínimo ${LIMITE}%)`,
      metricas: [{ nome: 'nota de mutação', valor: Number(n.nota.toFixed(1)), unidade: '%', limite: LIMITE, melhor: 'maior' },
        ...Object.entries(n.porArquivo).map(([a, v]) => ({ nome: a, valor: Number(v.nota.toFixed(1)), unidade: '%', melhor: 'maior' }))],
      achados: fracos.map(([a, v]) => ({ severidade: 'media', titulo: `${a}: só ${v.nota.toFixed(0)}% pegos`, detalhe: `${v.total - v.mortos} defeitos passaram sem nenhum teste reclamar` })),
    };
  });
  gravarCamada(camada);
  console.log(`${camada.icone} ${camada.nome}: ${camada.status} · ${camada.resumo}`);
  process.exit(camada.status === 'falhou' ? 1 : 0);
}
