// Função serverless (Vercel): GET /api/produtos?q=coca
import { listarProdutos } from '../src/api.js';

export default async function handler(req, res) {
  const params = new URL(req.url, 'http://x').searchParams;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 's-maxage=300, stale-while-revalidate');
  res.status(200).send(JSON.stringify(await listarProdutos(params.get('q') || '', params.get('ordem') || 'nome')));
}
