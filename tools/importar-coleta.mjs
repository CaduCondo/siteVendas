// Converte as listas copiadas das páginas públicas (data/coleta/<loja>.txt, uma linha "nome;preço") em ofertas.
// Uso: node tools/importar-coleta.mjs   ->  grava data/ofertas-coleta.json
// Só preço normal de prateleira (sem "No Cartão", "a partir de N unid." ou app). Quem coleta: ver docs/fontes.md.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const pasta = 'data/coleta';
const COLETADO_EM = process.env.COLETADO_EM || '2026-12-22T20:30:00Z';
const ofertas = [];
for (const arq of readdirSync(pasta).filter((a) => a.endsWith('.txt'))) {
  const loja = path.basename(arq, '.txt');
  for (const linha of readFileSync(path.join(pasta, arq), 'utf8').split('\n')) {
    const [nome, preco] = linha.split(';').map((s) => s?.trim());
    if (!nome || !preco) continue;
    const valor = Number(preco.replace(/\./g, '').replace(',', '.'));
    ofertas.push({ loja, nome, preco: valor, url: '', coletadoEm: COLETADO_EM });
  }
}
writeFileSync('data/ofertas-coleta.json', JSON.stringify({
  _sobre: 'Preços normais copiados das buscas públicas (sem login) em 22/12/2026 pelo navegador do CaDu, CEP padrão de cada site. Veja docs/fontes.md.',
  ofertas,
}, null, 1));
console.log(`${ofertas.length} ofertas gravadas`);
