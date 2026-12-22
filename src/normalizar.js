// Transforma o nome de um produto (como cada loja escreve) numa "chave" comum,
// para saber que "Refrigerante Coca-Cola Sem Açúcar Garrafa Pet 2 Litros" (Giga)
// e "Refrigerante Zero Açúcar Coca-Cola Garrafa 2L" (Pão de Açúcar) são o mesmo item.
//
// Regra de segurança: na dúvida, o produto NÃO entra na comparação (devolve null).
// Comparar preço de produtos diferentes é pior do que deixar um produto de fora.

const MARCAS = [
  'coca-cola', 'fanta', 'sprite', 'kuat', 'pepsi', 'guarana antarctica',
  'antarctica', 'schweppes', 'dolly', 'baly', 'tiss', 'del valle',
];

// Termos que viram a mesma "linha" do produto.
const LINHAS = [
  { linha: 'zero', termos: ['zero acucar', 'sem acucar', 'zero', 'diet', 'black', 'light'] },
  { linha: 'original', termos: ['original', 'tradicional'] },
];

const SABORES = ['laranja', 'uva', 'guarana', 'limao', 'maracuja', 'abacaxi'];

// Palavras que não mudam qual é o produto (embalagem, marketing, ligação).
// Qualquer outra palavra no nome é uma característica que o sistema ainda não conhece
// (ex.: cereja, vanilla, cafeína, triple z): o produto fica de fora até alguém revisar.
const PALAVRAS_NEUTRAS = new Set([
  'refrigerante', 'refri', 'garrafa', 'pet', 'lata', 'latas', 'sleek', 'sabor', 'de', 'do', 'da', 'com', 'sem', 'em',
  'acucar', 'original', 'tradicional', 'cola', 'pack', 'unidade', 'unidades', 'unid', 'und', 'un', 'cx', 'caixa',
  'fardo', 'garrafas', 'leve', 'mais', 'pague', 'menos', 'cada', 'litro', 'litros', 'lt', 'lts', 'l', 'ml', 'kg', 'g',
  'zero', 'diet', 'black', 'light', 'x',
]);

export function semAcento(texto) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/coca[\s-]?cola/g, 'coca-cola')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lê volume ou peso: "2L", "2 Litros", "2Lt", "2,5l", "350ml", "1kg", "500g". Devolve em ml ou g. */
export function lerMedida(texto) {
  const t = semAcento(texto);
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(ml|litros?|lts?|l|kg|g)\b/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(',', '.'));
  const unidade = m[2];
  if (unidade === 'ml') return { valor: Math.round(n), unidade: 'ml' };
  if (unidade.startsWith('l')) return { valor: Math.round(n * 1000), unidade: 'ml' };
  if (unidade === 'kg') return { valor: Math.round(n * 1000), unidade: 'g' };
  return { valor: Math.round(n), unidade: 'g' };
}

/** Quantidade de unidades no pacote: "Pack com 6", "c/ 12", "12 latas", "Cx 12", "caixa com 12", "2x2L". */
export function lerQuantidade(texto) {
  const t = semAcento(texto);
  const m =
    t.match(/pack com (\d+)/) ||
    t.match(/c\/\s*(\d+)/) ||
    t.match(/\b(?:cx|caixa|fardo)\.?\s*(?:com\s*|c\/\s*)?(\d+)/) ||
    t.match(/(\d+)\s*(?:unidades?|unid|und|un|latas?|garrafas?)\b/) ||
    t.match(/(\d+)\s*x\s*\d/);
  return m ? parseInt(m[1], 10) : 1;
}

/** Kit = vários produtos juntos ("Kit 4x...", "Coca + Fanta"). "Kit Kat" é um produto só. */
export function ehKit(texto) {
  const t = ` ${semAcento(texto).replace(/\bkit kat\b/g, 'kitkat')} `;
  return (
    /\bkit\b/.test(t) ||
    t.includes(' + ') ||
    /\be (fanta|sprite|kuat)\b/.test(t) ||
    t.includes('leve mais pague menos')
  );
}

function palavrasDesconhecidas(texto, marca) {
  const marcaTokens = new Set(marca.split(/[\s-]+/));
  return semAcento(texto)
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .filter((w) => !/^\d/.test(w)) // números e medidas: 2, 2l, 350ml, 2x2l
    .filter((w) => !PALAVRAS_NEUTRAS.has(w) && !marcaTokens.has(w) && !SABORES.includes(w));
}

/**
 * Devolve { chave, marca, linha, sabor, medida, quantidade } ou null quando não dá
 * para identificar o produto com segurança (aí ele não entra na comparação).
 */
export function ehMarcaConhecida(nome) {
  const t = semAcento(nome);
  return MARCAS.some((m) => t.includes(m));
}

export function identificar(nome) {
  if (ehKit(nome)) return null;
  const t = semAcento(nome);
  const marca = MARCAS.find((m) => t.includes(m));
  const medida = lerMedida(nome);
  if (!marca || !medida) return null;
  if (palavrasDesconhecidas(nome, marca).length > 0) return null;

  let linha = 'original';
  for (const l of LINHAS) {
    if (l.termos.some((termo) => t.includes(termo))) {
      linha = l.linha;
      break;
    }
  }
  const sabor = SABORES.find((s) => t.includes(s) && !marca.includes(s)) || null;
  const quantidade = lerQuantidade(nome);

  // A quantidade da embalagem NÃO entra na chave: o pack de 6 e a unidade são o mesmo produto,
  // e a comparação é feita pelo preço de cada unidade.
  const partes = [marca, sabor, linha, `${medida.valor}${medida.unidade}`].filter(Boolean);
  return { chave: partes.join('|'), marca, linha, sabor, medida, quantidade };
}
