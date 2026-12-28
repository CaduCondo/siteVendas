// Servidor simples (sem dependências): node src/servidor.js  ->  http://localhost:3000
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { tratar } from './rotas.js';
import { CABECALHOS_SEGURANCA } from './seguranca.js';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORTA = Number(process.env.PORT) || 3000;
const ARQUIVO_OFERTAS = process.env.OFERTAS; // sem OFERTAS usa os arquivos padrão de data/

async function lerCorpo(req) {
  const partes = [];
  let tamanho = 0;
  for await (const p of req) { tamanho += p.length; if (tamanho > 100_000) throw new Error('corpo grande demais'); partes.push(p); }
  const texto = Buffer.concat(partes).toString('utf8');
  return texto ? JSON.parse(texto) : undefined;
}

const servidor = http.createServer(async (req, res) => {
  for (const [k, v] of Object.entries(CABECALHOS_SEGURANCA)) res.setHeader(k, v);
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    let caminho = url.pathname;
    // /api/produtos/<chave> (endereço do detalhe) -> /api/produto?chave=<chave>
    const detalhe = caminho.match(/^\/api\/produtos\/(.+)$/);
    if (detalhe) { caminho = '/api/produto'; url.searchParams.set('chave', decodeURIComponent(detalhe[1])); }
    if (caminho.startsWith('/api/')) {
      let corpo;
      try { corpo = await lerCorpo(req); } catch { res.writeHead(400, { 'content-type': 'application/json', connection: 'close' }); return res.end('{"erro":"JSON inválido."}'); }
      const r = await tratar({ metodo: req.method, caminho, query: url.searchParams, corpo, arquivo: ARQUIVO_OFERTAS });
      res.writeHead(r.status, { 'content-type': r.tipo, ...(r.cache ? { 'cache-control': r.cache } : {}) });
      return res.end(r.corpo);
    }
    // Página única (#/produto/..., #/carrinho, #/checkout, #/pedido/...); /produto/<chave> abre a mesma página.
    if (caminho === '/' || caminho === '/index.html' || caminho.startsWith('/produto/')) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await readFile(path.join(raiz, 'public', 'index.html')));
    }
    if (caminho === '/validacao.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
      return res.end(await readFile(path.join(raiz, 'public', 'validacao.js')));
    }
    res.writeHead(404).end('não encontrado');
  } catch (erro) {
    console.error(erro);
    res.writeHead(500).end('erro interno');
  }
});

servidor.listen(PORTA, () => console.log(`Comparador rodando em http://localhost:${PORTA}`));
