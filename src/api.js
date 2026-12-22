import { paraCliente, buscar, ordenar } from './comparar.js';
import { produtosInternos } from './rotas.js';

/** Lista os produtos já comparados, no formato que pode ir para o cliente (sem loja). */
export async function listarProdutos(termo = '', ordem = 'nome', arquivo = process.env.OFERTAS) {
  return paraCliente(ordenar(buscar(await produtosInternos(arquivo), termo), ordem));
}
