import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { comparar, paraCliente, buscar } from './comparar.js';

const ARQUIVO_PADRAO = path.join(process.cwd(), 'data', 'ofertas-amostra.json');

/** Lista os produtos já comparados, no formato que pode ir para o cliente (sem loja). */
export async function listarProdutos(termo = '', arquivo = process.env.OFERTAS || ARQUIVO_PADRAO) {
  const { ofertas } = JSON.parse(await readFile(arquivo, 'utf8'));
  return paraCliente(buscar(comparar(ofertas), termo));
}
