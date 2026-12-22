import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// #74: texto e botões da paleta precisam de contraste mínimo AA (4,5:1).
const html = readFileSync('public/index.html', 'utf8');
const cor = (nome) => html.match(new RegExp(`--${nome}:\\s*(#[0-9a-fA-F]{6})`))[1];
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

for (const [texto, fundo, rotulo] of [
  ['#ffffff', cor('laranja'), 'botão de comprar (texto branco no laranja)'],
  ['#ffffff', cor('laranja-2'), 'botão de comprar ao passar o mouse'],
  ['#ffffff', cor('azul'), 'cabeçalho'],
  [cor('azul'), '#ffffff', 'preço'],
  [cor('azul-2'), '#ffffff', 'links e botões secundários'],
  [cor('verde'), '#ffffff', 'economia'],
  [cor('cinza'), cor('fundo'), 'texto de apoio sobre o fundo'],
  ['#b3261e', '#ffffff', 'mensagem de erro'],
]) {
  test(`#74 contraste AA: ${rotulo}`, () => {
    const r = razao(texto, fundo);
    assert.ok(r >= 4.5, `${rotulo}: ${r.toFixed(2)}:1`);
  });
}
