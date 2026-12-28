// Camada DESEMPENHO E CARGA (#92): mede a API sob carga leve (sem dependência externa) e compara com o orçamento de desempenho.
// Uso: node tools/qualidade/carga.js            (sobe o servidor local)  |  BASE_URL=https://... node tools/qualidade/carga.js
// Variáveis: CARGA_USUARIOS (padrão 20), CARGA_SEGUNDOS (padrão 8). Stress/soak: CARGA_SEGUNDOS=600 CARGA_USUARIOS=100.
import { criarCamada, gravarCamada, medirCamada, dentroDoLimite } from '../ci/camadas.js';
import { comServidor } from '../ci/servidor-teste.js';

const USUARIOS = Number(process.env.CARGA_USUARIOS || 20);
const SEGUNDOS = Number(process.env.CARGA_SEGUNDOS || 8);
// Orçamento (ms). Em ambiente publicado a rede conta; por isso os limites ficam folgados.
const REMOTO = !!process.env.BASE_URL;
const ORCAMENTO = REMOTO ? { p95: 1500, erros: 1 } : { p95: 250, erros: 0 };
const ROTAS = ['/api/produtos', '/api/produtos?q=arroz', '/api/secoes', '/api/promocoes', '/', '/api/produtos?q=coca'];

const pct = (v, p) => { const s = [...v].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)] : 0; };

const camada = await medirCamada({ id: 'carga', nome: 'Desempenho e carga', icone: '⚡' }, () => comServidor(async (base) => {
  const tempos = []; let erros = 0; let total = 0; const fim = Date.now() + SEGUNDOS * 1000;
  const t0 = Date.now();
  await Promise.all(Array.from({ length: USUARIOS }, async (_, n) => {
    for (let i = n; Date.now() < fim; i++) {
      const rota = ROTAS[i % ROTAS.length]; const t = performance.now();
      try { const r = await fetch(base + rota); await r.arrayBuffer(); if (r.status >= 500) erros++; } catch { erros++; }
      tempos.push(performance.now() - t); total++;
    }
  }));
  const seg = (Date.now() - t0) / 1000;
  const metricas = [
    { nome: 'p50', valor: Math.round(pct(tempos, 50)), unidade: 'ms' },
    { nome: 'p95', valor: Math.round(pct(tempos, 95)), unidade: 'ms', limite: ORCAMENTO.p95, melhor: 'menor' },
    { nome: 'p99', valor: Math.round(pct(tempos, 99)), unidade: 'ms' },
    { nome: 'pedidos por segundo', valor: Math.round(total / seg), unidade: 'req/s', melhor: 'maior' },
    { nome: 'erros', valor: erros, unidade: '', limite: ORCAMENTO.erros, melhor: 'menor' },
  ];
  const fora = metricas.filter((m) => !dentroDoLimite(m));
  return {
    status: fora.length ? 'falhou' : 'passou', metricas,
    resumo: `${total} pedidos com ${USUARIOS} usuários em ${SEGUNDOS}s${REMOTO ? ' (ambiente publicado)' : ''}`,
    achados: fora.map((m) => ({ severidade: 'alta', titulo: `${m.nome} acima do orçamento`, detalhe: `${m.valor}${m.unidade} (limite ${m.limite})` })),
  };
}));
gravarCamada(camada);
console.log(`${camada.icone} ${camada.nome}: ${camada.status} · ${camada.resumo} · ${camada.metricas.map((m) => `${m.nome}=${m.valor}${m.unidade}`).join(' ')}`);
process.exit(camada.status === 'falhou' ? 1 : 0);
