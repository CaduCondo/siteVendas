import { identificar } from './normalizar.js';
import { LOJAS } from './lojas.js';

/**
 * Oferta (como vem de cada loja):
 * {
 *   loja: 'paodeacucar' | 'carrefour' | 'giga' | 'tenda' | 'atacadao' | 'amazon' | 'mercadolivre',
 *   nome: string,            // nome exatamente como a loja mostra
 *   preco: number,           // preço que qualquer cliente paga por 1 unidade
 *   precoCondicional?: { valor: number, condicao: string }, // ex.: "a partir de 6 unid.", "no app", "cartão da loja"
 *   disponivel?: boolean,
 *   url: string,
 *   coletadoEm: string       // ISO
 * }
 */

/** Agrupa as ofertas pelo mesmo produto e escolhe a mais barata de cada grupo. */
export function comparar(ofertas, { usarPrecoCondicional = false } = {}) {
  const grupos = new Map();

  for (const oferta of ofertas) {
    if (oferta.disponivel === false) continue;
    if (!LOJAS[oferta.loja]) continue;
    const id = identificar(oferta.nome);
    if (!id) continue;
    if (!grupos.has(id.chave)) grupos.set(id.chave, { id, ofertas: [] });
    grupos.get(id.chave).ofertas.push(oferta);
  }

  const resultado = [];
  for (const { id, ofertas: lista } of grupos.values()) {
    // Regra do negócio: só entra produto que exista em pelo menos 1 mercado.
    // Item que só aparece na Amazon / Mercado Livre fica de fora.
    if (!lista.some((o) => LOJAS[o.loja].tipo === 'mercado')) continue;

    const precoEfetivo = (o) =>
      usarPrecoCondicional && o.precoCondicional ? Math.min(o.preco, o.precoCondicional.valor) : o.preco;

    const ordenadas = [...lista].sort((a, b) => precoEfetivo(a) - precoEfetivo(b));
    const vencedora = ordenadas[0];
    const maisCara = ordenadas[ordenadas.length - 1];

    resultado.push({
      chave: id.chave,
      nome: nomeExibicao(id, vencedora.nome),
      medida: id.medida,
      quantidade: id.quantidade,
      preco: precoEfetivo(vencedora),
      economia: round2(precoEfetivo(maisCara) - precoEfetivo(vencedora)),
      lojasComparadas: lista.length,
      // Uso interno (compra/entrega). NUNCA vai para o cliente: ver paraCliente().
      _interno: { loja: vencedora.loja, url: vencedora.url, todas: ordenadas },
    });
  }

  return resultado.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Versão que pode ir para o site: sem loja, sem link da loja. */
export function paraCliente(itens) {
  return itens.map(({ _interno, ...publico }) => publico);
}

export function buscar(itens, termo) {
  const t = termo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (t.length === 0) return itens;
  return itens.filter((item) => {
    const alvo = `${item.nome} ${item.chave}`.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    return t.every((palavra) => alvo.includes(palavra));
  });
}

function nomeExibicao(id, nomeOriginal) {
  const marca = id.marca.replace(/\b\w/g, (c) => c.toUpperCase());
  const linha = id.linha === 'zero' ? 'Zero Açúcar' : 'Original';
  const sabor = id.sabor ? ` ${id.sabor[0].toUpperCase()}${id.sabor.slice(1)}` : '';
  const medida =
    id.medida.unidade === 'ml'
      ? id.medida.valor >= 1000
        ? `${String(id.medida.valor / 1000).replace('.', ',')}L`
        : `${id.medida.valor}ml`
      : id.medida.valor >= 1000
        ? `${String(id.medida.valor / 1000).replace('.', ',')}kg`
        : `${id.medida.valor}g`;
  const pack = id.quantidade > 1 ? ` (pack com ${id.quantidade})` : '';
  const tipo = /refrigerante/i.test(nomeOriginal) ? 'Refrigerante ' : '';
  return `${tipo}${marca}${sabor} ${linha} ${medida}${pack}`;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
