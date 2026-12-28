// Promoções da home: produtos em que o menor preço está bem abaixo do maior preço encontrado.
// Recebe itens já públicos (paraCliente), por isso nunca expõe a loja.
export const DESCONTO_MINIMO = 0.08;

// ordem 'pct' (padrão): maior desconto em %. ordem 'reais': maior diferença em R$ entre o menor e o maior preço.
export function promocoes(itensPublicos, limite = 6, ordem = 'pct') {
  return itensPublicos
    .filter((p) => p.lojasComparadas >= 2 && p.economia > 0)
    .map((p) => ({ ...p, precoCheio: Math.round((p.preco + p.economia) * 100) / 100, descontoPct: Math.round((p.economia / (p.preco + p.economia)) * 100) }))
    .filter((p) => p.economia / (p.preco + p.economia) >= DESCONTO_MINIMO)
    .sort(ordem === 'reais' ? (a, b) => b.economia - a.economia || b.descontoPct - a.descontoPct : (a, b) => b.descontoPct - a.descontoPct || b.economia - a.economia)
    .slice(0, limite);
}
