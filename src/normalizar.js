// Transforma o nome de um produto (como cada loja escreve) numa "chave" comum,
// para saber que "Refrigerante Coca-Cola Sem Açúcar Garrafa Pet 2 Litros" (Giga)
// e "Refrigerante Zero Açúcar Coca-Cola Garrafa 2L" (Pão de Açúcar) são o mesmo item.

const MARCAS = [
  'coca-cola', 'fanta', 'sprite', 'kuat', 'pepsi', 'guarana antarctica',
  'antarctica', 'schweppes', 'dolly', 'baly', 'tiss', 'del valle',
];

// Termos que viram a mesma "linha" do produto.
const LINHAS = [
  { linha: 'zero', termos: ['zero acucar', 'sem acucar', 'zero', 'diet'] },
  { linha: 'original', termos: ['original', 'tradicional'] },
];

const SABORES = ['laranja', 'uva', 'guarana', 'limao', 'maracuja', 'abacaxi'];

// Palavras que indicam kit/combinação de produtos diferentes: não comparamos.
const PALAVRAS_KIT = ['kit', ' + ', ' e fanta', ' e sprite', ' e kuat', 'leve mais pague menos'];

export function semAcento(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/coca[\s-]?cola/g, 'coca-cola')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lê volume ou peso: "2L", "2 Litros", "2,5l", "350ml", "1kg", "500g". Devolve em ml ou g. */
export function lerMedida(texto) {
  const t = semAcento(texto);
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(ml|l|litros?|kg|g)\b/);
  if (!m) return null;
  const n = parseFloat(m[1].replace(',', '.'));
  const unidade = m[2];
  if (unidade === 'ml') return { valor: Math.round(n), unidade: 'ml' };
  if (unidade.startsWith('l')) return { valor: Math.round(n * 1000), unidade: 'ml' };
  if (unidade === 'kg') return { valor: Math.round(n * 1000), unidade: 'g' };
  return { valor: Math.round(n), unidade: 'g' };
}

/** Quantidade de unidades no pacote: "Pack com 6", "c/ 12", "6 unidades", "2x2L". */
export function lerQuantidade(texto) {
  const t = semAcento(texto);
  const m =
    t.match(/pack com (\d+)/) ||
    t.match(/c\/\s*(\d+)/) ||
    t.match(/(\d+)\s*unidades/) ||
    t.match(/(\d+)\s*x\s*\d/);
  return m ? parseInt(m[1], 10) : 1;
}

export function ehKit(texto) {
  const t = ` ${semAcento(texto)} `;
  return PALAVRAS_KIT.some((p) => t.includes(p));
}

/**
 * Devolve { chave, marca, linha, sabor, medida, quantidade } ou null quando não dá
 * para identificar o produto com segurança (aí ele não entra na comparação).
 */
export function identificar(nome) {
  if (ehKit(nome)) return null;
  const t = semAcento(nome);
  const marca = MARCAS.find((m) => t.includes(m));
  const medida = lerMedida(nome);
  if (!marca || !medida) return null;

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
