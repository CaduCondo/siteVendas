// Servidor simples (sem dependências): node src/servidor.js  ->  http://localhost:3000
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { comparar, paraCliente, buscar } from './comparar.js';

const raiz = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORTA = Number(process.env.PORT) || 3000;
const ARQUIVO_OFERTAS = process.env.OFERTAS || path.join(raiz, 'data', 'ofertas-amostra.json');

async function carregarCatalogo() {
  const { ofertas } = JSON.parse(await readFile(ARQUIVO_OFERTAS, 'utf8'));
  return comparar(ofertas);
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname === '/api/produtos') {
      const itens = buscar(await carregarCatalogo(), url.searchParams.get('q') || '');
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(paraCliente(itens)));
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await readFile(path.join(raiz, 'public', 'index.html')));
    }
    res.writeHead(404).end('não encontrado');
  } catch (erro) {
    console.error(erro);
    res.writeHead(500).end('erro interno');
  }
});

servidor.listen(PORTA, () => console.log(`Comparador rodando em http://localhost:${PORTA}`));
