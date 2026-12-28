// Camada ACESSIBILIDADE (#93): axe-core nas telas principais, no computador e no celular.
// Sérias/críticas reprovam; leves e moderadas aparecem como aviso. Uso: node tools/qualidade/acessibilidade.js (ou BASE_URL=...)
import { createRequire } from 'node:module';
import { chromium, devices } from '@playwright/test';
import { gravarCamada, medirCamada } from '../ci/camadas.js';
import { comServidor } from '../ci/servidor-teste.js';

const axeFonte = (await import('node:fs')).readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const CHAVE = encodeURIComponent('coca-cola|original|200ml');
// Em cada passo a página já está com um produto no carrinho (o passo "produto" adiciona antes de seguir).
const TELAS = [['home', '/'], ['produto', `/#/produto/${CHAVE}`], ['carrinho', '/#/carrinho'], ['checkout', '/#/checkout']];
const PERFIS = [['computador', devices['Desktop Chrome']], ['celular', devices['Pixel 7']]];

const camada = await medirCamada({ id: 'acessibilidade', nome: 'Acessibilidade (axe)', icone: '♿' }, () => comServidor(async (base) => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const achados = []; let graves = 0, leves = 0, telas = 0;
  const registrar = (r, perfil, tela) => {
    for (const v of r.violations) {
      const grave = ['serious', 'critical'].includes(v.impact);
      grave ? graves++ : leves++;
      achados.push({ severidade: grave ? 'alta' : 'baixa', titulo: `[${perfil}/${tela}] ${v.id}: ${v.help}`, detalhe: `${v.nodes.length} elemento(s), ex.: ${v.nodes[0]?.target?.join(' ')}` });
    }
  };
  try {
    for (const [perfil, device] of PERFIS) {
      const ctx = await browser.newContext(device);
      const page = await ctx.newPage();
      for (const [tela, caminho] of TELAS) {
        await page.goto(base + caminho); await page.waitForLoadState('networkidle');
        if (tela === 'produto') {
          await page.getByTestId('adicionar-detalhe').waitFor();   // sem o botão, a tela não carregou: falha de verdade
          await page.addScriptTag({ content: axeFonte });
          const r0 = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] }));
          telas++; registrar(r0, perfil, tela);
          await page.getByTestId('adicionar-detalhe').click(); await page.waitForLoadState('networkidle');
          continue;
        }
        if (tela === 'checkout') { await page.goto(base + caminho); await page.waitForLoadState('networkidle'); }
        await page.addScriptTag({ content: axeFonte });
        await page.addScriptTag({ content: axeFonte });
        const r = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'best-practice'] }));
        telas++; registrar(r, perfil, tela);
      }
      await ctx.close();
    }
  } finally { await browser.close(); }
  return {
    status: graves ? 'falhou' : leves ? 'aviso' : 'passou', achados,
    resumo: `${telas} telas conferidas (computador e celular): ${graves} problema(s) sério(s), ${leves} leve(s)`,
    metricas: [{ nome: 'problemas sérios/críticos', valor: graves, unidade: '', limite: 0, melhor: 'menor' }, { nome: 'problemas leves/moderados', valor: leves, unidade: '' }],
  };
}));
gravarCamada(camada);
console.log(`${camada.icone} ${camada.nome}: ${camada.status} · ${camada.resumo}`);
for (const x of camada.achados) console.log(` - [${x.severidade}] ${x.titulo} — ${x.detalhe}`);
process.exit(camada.status === 'falhou' ? 1 : 0);
