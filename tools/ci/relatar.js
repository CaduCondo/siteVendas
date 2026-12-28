// Relatório do CI (sucesso e falha) + histórico de tempos na branch `ci-historico`.
// Mesmo padrão do projetoOrcamento: guarda as últimas 5 execuções de cada ambiente (dev.json / prod.json),
// com o tempo de cada etapa e de cada cenário, e compara com a execução anterior (mais rápido ou mais lento).
// Serve também como teste de performance. As funções puras são testadas em test/ci-relatar.test.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerCamadas, reprova, dentroDoLimite } from './camadas.js';

export const MAX_HISTORICO = 5;
export const MOSTRAR_ULTIMAS = 3;
const ANSI = /\u001b\[[0-9;]*m/g;
const limpar = (t) => String(t || '').replace(ANSI, '').trim();

export const ambienteDe = (branch) => (branch === 'main' ? 'PROD' : 'DEV');

/** "passou" só quando rodou de verdade (cenário pulado ou instável não conta como passou). */
function passouDeVerdade(spec) {
  const testes = spec.tests || [];
  return !!spec.ok && testes.length > 0 && testes.every((t) => t.status === 'expected');
}

/** Lê o resultado do Playwright (reporter json) e devolve cada cenário: projeto, nome, ok, tempo e erro. */
export function lerCenarios(resultado) {
  const lista = [];
  const visitar = (suite) => {
    for (const spec of suite.specs || []) {
      const tests = spec.tests || [];
      const resultados = tests.flatMap((t) => t.results || []);
      const erro = resultados.map((r) => r.error?.message || r.errors?.[0]?.message).find(Boolean);
      lista.push({
        projeto: tests[0]?.projectName || 'bdd',
        nome: spec.title,
        ok: passouDeVerdade(spec),
        status: tests.map((t) => t.status).join(','),
        ms: resultados.length ? resultados.reduce((s, r) => s + (r.duration || 0), 0) : null,
        erro: limpar(erro).split('\n').slice(0, 6).join('\n').slice(0, 600),
      });
    }
    for (const s of suite.suites || []) visitar(s);
  };
  for (const s of resultado?.suites || []) visitar(s);
  return lista;
}

export const chaveCenario = (c) => `${c.projeto}|${c.nome}`;

/** Entrada do histórico de uma execução. `etapas` em segundos, `total` em segundos. */
export function entradaHistorico({ run, numero, sha, data, passou, etapas, total, cenarios, camadas = [] }) {
  const tempos = {};
  for (const c of cenarios) if (c.ms != null) tempos[chaveCenario(c)] = Math.round(c.ms);
  return {
    run: String(run), numero: numero ? Number(numero) : null, sha, data, passou, total, etapas,
    aprovados: cenarios.filter((c) => c.ok).length, cenarios: cenarios.length, tempos,
    camadas: Object.fromEntries(camadas.map((c) => [c.id, { status: c.status, metricas: Object.fromEntries((c.metricas || []).map((m) => [m.nome, m.valor])) }])),
  };
}

/** Guarda a execução e mantém só as últimas 5 (a 6ª apaga a mais antiga). */
export function guardarNoHistorico(historico, entrada, max = MAX_HISTORICO) {
  const lista = (Array.isArray(historico) ? historico : []).filter((h) => h && h.run !== entrada.run);
  lista.push(entrada);
  return lista.slice(-max);
}

const dif = (agora, antes) =>
  agora == null || antes == null ? null : { seg: agora - antes, pct: antes ? ((agora - antes) / antes) * 100 : 0 };

/** Compara com a execução ANTERIOR: tempo total, cada etapa e cada cenário. Menos de 0,5 s ou 5% é "igual". */
export function comparar(historico, atual) {
  const anterior = [...historico].filter((h) => h.run !== atual.run).pop() || null;
  const cenarios = Object.entries(atual.tempos || {})
    .map(([chave, agora]) => ({ chave, agora, antes: anterior?.tempos?.[chave] }))
    .map((c) => ({ ...c, dif: dif(c.agora, c.antes) }));
  const mudou = (c) => c.dif && Math.abs(c.dif.seg) >= 500 && Math.abs(c.dif.pct) >= 5;
  const etapas = Object.entries(atual.etapas || {}).map(([nome, agora]) => ({ nome, agora, antes: anterior?.etapas?.[nome], dif: dif(agora, anterior?.etapas?.[nome]) }));
  return {
    anterior,
    total: anterior ? dif(atual.total, anterior.total) : null,
    etapas,
    lentos: [...cenarios].sort((a, b) => b.agora - a.agora).slice(0, 10),
    ficaramLentos: cenarios.filter((c) => mudou(c) && c.dif.seg > 0).sort((a, b) => b.dif.seg - a.dif.seg).slice(0, 5),
    ficaramRapidos: cenarios.filter((c) => mudou(c) && c.dif.seg < 0).sort((a, b) => a.dif.seg - b.dif.seg).slice(0, 5),
  };
}

export function fmtDur(seg) {
  if (seg == null || !Number.isFinite(seg)) return '—';
  seg = Math.round(seg);
  return seg < 60 ? `${seg}s` : `${Math.floor(seg / 60)}min ${String(seg % 60).padStart(2, '0')}s`;
}
export const fmtMs = (ms) => (ms == null ? '—' : ms < 10_000 ? `${(ms / 1000).toFixed(1)}s` : fmtDur(ms / 1000));

/** ▲ mais lento, ▼ mais rápido, = igual. `ms` indica se os valores estão em milissegundos. */
export function difTexto(d, ms = false) {
  if (!d) return 'sem tempo anterior';
  const f = ms ? fmtMs : fmtDur;
  const mudou = ms ? Math.abs(d.seg) >= 500 && Math.abs(d.pct) >= 5 : Math.abs(d.seg) >= 1 && Math.abs(d.pct) >= 5;
  if (!mudou) return '= igual';
  return `${d.seg > 0 ? '▲ mais lento' : '▼ mais rápido'} ${f(Math.abs(d.seg))} (${d.pct > 0 ? '+' : ''}${d.pct.toFixed(0)}%)`;
}

export function assunto(branch, passou) {
  return `${passou ? '✅' : '❌'} siteVendas - ${ambienteDe(branch)} - ${passou ? 'PASSOU' : 'FALHOU'}`;
}

const ICONE_STATUS = { passou: '✅', aviso: '⚠️', falhou: '❌', pulado: '⏭️' };

/** Compara as métricas de cada camada com as da execução anterior. "pior" = andou na direção errada (mais de 10%). */
export function compararCamadas(camadas, anterior) {
  const linhas = [];
  for (const c of camadas) {
    const antes = anterior?.camadas?.[c.id]?.metricas || {};
    for (const m of c.metricas || []) {
      const a = antes[m.nome];
      if (a == null || a === m.valor) continue;
      const pct = a ? ((m.valor - a) / Math.abs(a)) * 100 : 100;
      const melhorMaior = (m.melhor || 'menor') === 'maior';
      const piorou = melhorMaior ? m.valor < a : m.valor > a;
      if (Math.abs(pct) < 10) continue;
      linhas.push({ camada: c.nome, metrica: m.nome, antes: a, agora: m.valor, unidade: m.unidade || '', pct, piorou });
    }
  }
  return linhas;
}

/** Seção "Camadas de teste" do relatório (formato único, ver docs/relatorio-ci.md). */
export function secaoCamadas(camadas, anterior) {
  if (!camadas.length) return [];
  const L = ['', '## Camadas de teste', '| Camada | Resultado | O que foi verificado | Tempo |', '|---|---|---|---|'];
  for (const c of camadas) L.push(`| ${c.icone} ${c.nome} | ${ICONE_STATUS[c.status]} ${c.status} | ${c.resumo || '—'} | ${c.duracaoSeg != null ? fmtDur(c.duracaoSeg) : '—'} |`);
  const comLimite = camadas.flatMap((c) => (c.metricas || []).filter((m) => m.limite != null).map((m) => ({ ...m, camada: c.nome })));
  if (comLimite.length) {
    L.push('', '### Metas e limites', '| Camada | Medida | Valor | Limite | |', '|---|---|---|---|---|');
    for (const m of comLimite) L.push(`| ${m.camada} | ${m.nome} | ${m.valor}${m.unidade || ''} | ${(m.melhor || 'menor') === 'menor' ? '≤' : '≥'} ${m.limite}${m.unidade || ''} | ${dentroDoLimite(m) ? '✅' : '❌'} |`);
  }
  const achados = camadas.filter((c) => c.achados?.length);
  if (achados.length) {
    L.push('', '### Achados');
    for (const c of achados) {
      L.push(`**${c.icone} ${c.nome}**`);
      for (const a of c.achados.slice(0, 15)) L.push(`- [${a.severidade}] ${a.titulo}${a.detalhe ? ` — ${a.detalhe}` : ''}`);
      if (c.achados.length > 15) L.push(`- … e mais ${c.achados.length - 15}`);
    }
  }
  const dif = compararCamadas(camadas, anterior);
  if (dif.length) {
    L.push('', '### Comparado à execução anterior (mudanças de 10% ou mais)', '| Camada | Medida | Antes | Agora | |', '|---|---|---|---|---|');
    for (const d of dif) L.push(`| ${d.camada} | ${d.metrica} | ${d.antes}${d.unidade} | ${d.agora}${d.unidade} | ${d.piorou ? '▲ piorou' : '▼ melhorou'} (${d.pct > 0 ? '+' : ''}${d.pct.toFixed(0)}%) |`);
  }
  return L;
}

/** Relatório em Markdown (aparece no resumo da execução no GitHub e fica no artefato `relatorio-ci`). */
export function montarRelatorio({ branch, sha, runUrl, jobs, cenarios, historico, atual, camadas = [] }) {
  const cmp = comparar(historico, atual);
  const passou = atual.passou;
  const falhas = cenarios.filter((c) => !c.ok);
  const L = [];
  L.push(`# ${assunto(branch, passou)}`);
  L.push('');
  L.push(`Commit \`${String(sha).slice(0, 7)}\` em \`${branch}\`${runUrl ? ` · [execução](${runUrl})` : ''}`);
  L.push('');
  const camadasRuins = camadas.filter(reprova);
  L.push(`**${atual.aprovados} de ${atual.cenarios} cenários passaram** · tempo do CI **${fmtDur(atual.total)}** · ${cmp.anterior ? difTexto(cmp.total) + ' que a execução anterior' : 'primeira execução gravada'}`);
  L.push('');
  if (camadas.length) L.push(`**${camadas.length - camadasRuins.length} de ${camadas.length} camadas de teste ok**${camadasRuins.length ? ` · reprovaram: ${camadasRuins.map((c) => c.nome).join(', ')}` : ''}`, '');
  L.push('## Etapas');
  L.push('| Etapa | Resultado | Tempo | Comparado à anterior |', '|---|---|---|---|');
  for (const e of cmp.etapas) L.push(`| ${e.nome} | ${jobs?.[e.nome] === 'failure' ? '❌' : jobs?.[e.nome] === 'skipped' ? '⏭️' : '✅'} | ${fmtDur(e.agora)} | ${difTexto(e.dif)} |`);
  if (falhas.length) {
    L.push('', `## ❌ Cenários que falharam (${falhas.length})`);
    for (const f of falhas) L.push(`- **${f.projeto}** · ${f.nome}${f.erro ? `\n  \`\`\`\n  ${f.erro.replace(/\n/g, '\n  ')}\n  \`\`\`` : ''}`);
  }
  const tabela = (lista, vazio) =>
    lista.length ? ['| Cenário | Agora | Antes | Diferença |', '|---|---|---|---|', ...lista.map((c) => `| ${c.chave} | ${fmtMs(c.agora)} | ${fmtMs(c.antes)} | ${difTexto(c.dif, true)} |`)] : [vazio];
  L.push('', '## 🐢 10 cenários mais lentos', ...tabela(cmp.lentos, '_sem cenários_'));
  if (cmp.ficaramLentos.length) L.push('', '## ▲ Ficaram mais lentos (possível perda de performance)', ...tabela(cmp.ficaramLentos));
  if (cmp.ficaramRapidos.length) L.push('', '## ▼ Ficaram mais rápidos', ...tabela(cmp.ficaramRapidos));
  L.push(...secaoCamadas(camadas, cmp.anterior));
  const ultimas = historico.slice(-MOSTRAR_ULTIMAS).reverse();
  L.push('', `## Últimas ${ultimas.length} execuções`, '| # | Resultado | Cenários | Tempo |', '|---|---|---|---|');
  for (const h of ultimas) L.push(`| ${h.numero ?? '—'} | ${h.passou ? '✅' : '❌'} | ${h.aprovados ?? '—'}/${h.cenarios ?? '—'} | ${fmtDur(h.total)} |`);
  return L.join('\n') + '\n';
}

const lerJson = (arq, padrao) => {
  try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch { return padrao; }
};

/** Resultado de cada etapa a partir das variáveis R_* do workflow (success|failure|skipped|cancelled). */
function main(env = process.env) {
  const branch = env.BRANCH || 'develop';
  const amb = ambienteDe(branch).toLowerCase();
  const resultado = lerJson(env.RESULTADO_JSON || 'resultado-bdd.json', { suites: [] });
  const cenarios = lerCenarios(resultado);
  const etapas = lerJson(env.ETAPAS_JSON || 'etapas.json', {});   // { unitarios: seg, bdd: seg }
  const total = Object.values(etapas).reduce((s, v) => s + (Number(v) || 0), 0);
  const jobs = { unitarios: env.R_UNITARIOS || 'success', bdd: env.R_BDD || 'success' };
  const camadas = lerCamadas(env.DIR_CAMADAS || 'relatorio-ci/camadas');
  const passou = jobs.unitarios === 'success' && jobs.bdd === 'success' && cenarios.length > 0 && cenarios.every((c) => c.ok) && !camadas.some(reprova);

  const hist = env.HISTORICO_DIR || 'ci-historico';
  const arq = path.join(hist, `${amb}.json`);
  const antes = lerJson(arq, []);
  const atual = entradaHistorico({ run: env.RUN_ID || Date.now(), numero: env.RUN_NUMBER, sha: env.SHA || '', data: new Date().toISOString(), passou, etapas, total, cenarios, camadas });
  const historico = guardarNoHistorico(antes, atual);
  const md = montarRelatorio({ branch, sha: env.SHA || '', runUrl: env.RUN_URL, jobs, cenarios, historico, atual, camadas });

  fs.mkdirSync('relatorio-ci', { recursive: true });
  fs.writeFileSync('relatorio-ci/resumo.md', md);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, md);
  // Pull request só relata; o histórico (base da comparação de tempo) é de develop/main.
  if (env.GRAVAR_HISTORICO === '1') {
    fs.mkdirSync(hist, { recursive: true });
    fs.writeFileSync(arq, JSON.stringify(historico, null, 1));
  }
  console.log(md);
  return passou;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
