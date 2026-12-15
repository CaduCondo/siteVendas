// Lojas consultadas. "mercado" define quais produtos entram no catálogo;
// "marketplace" só entra na comparação de preço de um produto que já existe em algum mercado.
export const LOJAS = {
  paodeacucar: { nome: 'Pão de Açúcar', tipo: 'mercado', site: 'https://www.paodeacucar.com/' },
  carrefour: { nome: 'Carrefour', tipo: 'mercado', site: 'https://mercado.carrefour.com.br/' },
  giga: { nome: 'Giga Atacado', tipo: 'mercado', site: 'https://www.giga.com.vc/' },
  tenda: { nome: 'Tenda Atacado', tipo: 'mercado', site: 'https://www.tendaatacado.com.br/' },
  atacadao: { nome: 'Atacadão', tipo: 'mercado', site: 'https://www.atacadao.com.br/' },
  amazon: { nome: 'Amazon', tipo: 'marketplace', site: 'https://www.amazon.com.br/' },
  mercadolivre: { nome: 'Mercado Livre', tipo: 'marketplace', site: 'https://www.mercadolivre.com.br/' },
};
