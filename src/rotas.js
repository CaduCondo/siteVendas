// Rotas da API, iguais no servidor local (src/servidor.js) e nas funções da Vercel (api/*.js).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { comparar, paraCliente, buscar, ordenar } from './comparar.js';
import { conferirCarrinho, criarPedido } from './pedido.js';
import { buscarImagem, IMAGEM_PADRAO } from './imagens.js';

// Amostra de refrigerantes (15/12) + listas coletadas em 22/12 (arroz, feijão, leite, óleo, açúcar...).
const ARQUIVOS_PADRAO = ['ofertas-amostra.json', 'ofertas-coleta.json'].map((a) => path.join(process.cwd(), 'data', a));
const JSON_UTF8 = 'application/json; charset=utf-8';

/** Todos os produtos comparados, com o uso interno (loja, imagens). NUNCA sair daqui sem passar por paraCliente(). */
export async function produtosInternos(arquivo = process.env.OFERTAS) {
  const arquivos = arquivo ? [arquivo] : ARQUIVOS_PADRAO;
  const ofertas = [];
  for (const a of arquivos) ofertas.push(...JSON.parse(await readFile(a, 'utf8')).ofertas);
  return comparar(ofertas);
}

const json = (status, corpo, extra = {}) => ({ status, tipo: JSON_UTF8, corpo: JSON.stringify(corpo), ...extra });

export async function tratar({ metodo, caminho, query = new URLSearchParams(), corpo, arquivo }) {
  try {
    if (caminho === '/api/produtos' && metodo === 'GET') {
      const itens = paraCliente(ordenar(buscar(await produtosInternos(arquivo), query.get('q') || ''), query.get('ordem') || 'nome'));
      return json(200, itens, { cache: 's-maxage=300, stale-while-revalidate' });
    }
    if (caminho === '/api/produto' && metodo === 'GET') {
      const p = (await produtosInternos(arquivo)).find((x) => x.chave === query.get('chave'));
      return p ? json(200, paraCliente([p])[0]) : json(404, { erro: 'Produto não encontrado.' });
    }
    if (caminho === '/api/carrinho' && metodo === 'POST') {
      return json(200, conferirCarrinho(corpo?.itens, await produtosInternos(arquivo)));
    }
    if (caminho === '/api/pedidos' && metodo === 'POST') {
      const r = await criarPedido(corpo, await produtosInternos(arquivo));
      return json(r.status, r.corpo);
    }
    if (caminho === '/api/imagem' && metodo === 'GET') {
      const p = (await produtosInternos(arquivo)).find((x) => x.chave === query.get('c'));
      const img = p ? await buscarImagem(p, query.get('n')).catch(() => null) : null;
      if (img) return { status: 200, tipo: img.tipo, corpo: img.corpo, cache: 'public, max-age=86400' };
      return { status: 200, tipo: 'image/svg+xml', corpo: IMAGEM_PADRAO, cache: 'public, max-age=300' };
    }
    return json(404, { erro: 'Rota não encontrada.' });
  } catch (erro) {
    console.error(erro);
    return json(500, { erro: 'Erro interno.' });
  }
}
