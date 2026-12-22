// Função serverless (Vercel): /api/produtos
import { tratar } from '../src/rotas.js';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const r = await tratar({ metodo: req.method, caminho: '/api/produtos', query: url.searchParams, corpo: req.body });
  res.setHeader('content-type', r.tipo);
  if (r.cache) res.setHeader('cache-control', r.cache);
  res.status(r.status).send(r.corpo);
}
