// Identifica o produto de uma oferta (qualquer categoria) e devolve a chave usada para juntar lojas.
//
// Ordem de confiança:
//   1. EAN (código de barras) quando a loja informa: é o mesmo produto, sem discussão.
//   2. Refrigerantes conhecidos (src/normalizar.js): regras específicas, bem testadas.
//   3. Genérico: marca + palavras que descrevem o produto + medida. Só junta ofertas quando TODAS
//      as palavras coincidem. Na dúvida, o produto fica separado (nunca mistura produtos diferentes).
import { identificar, ehMarcaConhecida, ehKit, lerMedida, lerQuantidade, semAcento } from './normalizar.js';

// Palavras que não ajudam a diferenciar um produto de outro (ligação, embalagem, marketing).
const NEUTRAS = new Set([
  'de', 'do', 'da', 'dos', 'das', 'com', 'e', 'em', 'para', 'a', 'o', 'pct', 'pacote', 'embalagem', 'un', 'und', 'unid',
  'unidade', 'unidades', 'pack', 'cx', 'caixa', 'fardo', 'original', 'tradicional', 'novo', 'nova', 'leve', 'pague',
  'mais', 'menos', 'cada', 'sabor', 'garrafa', 'pet', 'sleek', 'branco', 'branca',
]);

const SINONIMOS_ZERO = /\b(?:sem acucar|zero acucar|zero|diet|light|black)\b/g;

/** Tira da frase a medida ("5kg", "2 litros") e a quantidade ("pack com 6", "12 latas", "2x"). */
function removerMedidaEQuantidade(t) {
  return t
    .replace(/(\d+(?:[.,]\d+)?)\s*(?:ml|litros?|lts?|l|kg|g)\b/g, ' ')
    .replace(/pack com \d+|c\/\s*\d+|\b(?:cx|caixa|fardo)\.?\s*(?:com\s*|c\/\s*)?\d+|\d+\s*(?:unidades?|unid|und|un|latas?|garrafas?)\b|\d+\s*x\s*\d*/g, ' ');
}

function limparEan(ean) {
  const d = String(ean ?? '').replace(/\D/g, '');
  return [8, 12, 13, 14].includes(d.length) && /[1-9]/.test(d) ? d.padStart(14, '0') : null;
}

export function identificarOferta(oferta) {
  const nome = oferta?.nome;
  if (typeof nome !== 'string' || !nome.trim() || ehKit(nome)) return null;

  const medida = lerMedida(nome);
  const quantidade = lerQuantidade(nome);
  const ean = limparEan(oferta.ean);

  if (ean) return { chave: `ean:${ean}`, origem: 'ean', medida, quantidade, ean };

  const refri = identificar(nome);
  if (refri) return { ...refri, origem: 'refrigerante' };

  // Refrigerante de marca conhecida que o sistema não soube identificar (sabor novo etc.): fica fora.
  if (ehMarcaConhecida(nome)) return null;

  let t = semAcento(nome).replace(SINONIMOS_ZERO, ' zero ');
  t = removerMedidaEQuantidade(t).replace(/\btipo 1\b/g, ' ');
  const palavras = [...new Set(t.split(/[^a-z0-9]+/).filter((w) => w && !NEUTRAS.has(w)))].sort();
  if (palavras.length === 0) return null;

  const partes = [...palavras, medida ? `${medida.valor}${medida.unidade}` : 'un'];
  return { chave: partes.join('|'), origem: 'generico', medida, quantidade, palavras };
}
