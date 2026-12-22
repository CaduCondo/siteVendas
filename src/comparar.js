import { identificarOferta } from './produto.js';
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
    // Erro de coleta (preço 0, vazio, negativo, texto) nunca pode virar "menor preço".
    if (!precoValido(oferta.preco)) continue;
    if (!LOJAS[oferta.loja]) continue;
    const id = identificarOferta(oferta);
    if (!id) continue;
    if (!grupos.has(id.chave)) grupos.set(id.chave, { id: { ...id, quantidadeDe: new Map() }, ofertas: [] });
    const grupo = grupos.get(id.chave);
    grupo.id.quantidadeDe.set(oferta, id.quantidade);
    grupo.ofertas.push(oferta);
  }

  const resultado = [];
  for (const { id, ofertas: lista } of grupos.values()) {
    // Regra do negócio: só entra produto que exista em pelo menos 1 mercado.
    // Item que só aparece na Amazon / Mercado Livre fica de fora.
    if (!lista.some((o) => LOJAS[o.loja].tipo === 'mercado')) continue;

    // Preço de UMA unidade (pack de 6 a R$ 60 = R$ 10 cada), para packs e unidades serem comparáveis.
    const comUnidade = lista.map((o) => {
      const qtd = id.quantidadeDe.get(o);
      const preco =
        usarPrecoCondicional && precoValido(o.precoCondicional?.valor)
          ? Math.min(o.preco, o.precoCondicional.valor)
          : o.preco;
      return { oferta: o, qtd, unitario: preco / qtd };
    });
    comUnidade.sort((a, b) => a.unitario - b.unitario);
    const vencedora = comUnidade[0];
    const maisCara = comUnidade[comUnidade.length - 1];
    const unitario = round2(vencedora.unitario);

    resultado.push({
      chave: id.chave,
      nome: nomeExibicao(id, lista.map((o) => o.nome)),
      medida: id.medida,
      preco: unitario,
      ...(id.medida ? precoPorMedida(unitario, id.medida) : {}),
      // Se o menor preço vem de um pack, o cliente precisa comprar o pack inteiro.
      quantidadeMinima: vencedora.qtd,
      precoDoPack: round2(unitario * vencedora.qtd),
      economia: round2(maisCara.unitario - vencedora.unitario),
      marca: id.marca || null,
      descricao: lista.map((o) => o.descricao).filter(Boolean).sort((a, b) => b.length - a.length)[0] || null,
      comparacao: comparacaoAnonima(comUnidade),
      lojasComparadas: new Set(lista.map((o) => o.loja)).size,
      // Uso interno (compra/entrega). NUNCA vai para o cliente: ver paraCliente().
      _interno: {
        loja: vencedora.oferta.loja,
        url: vencedora.oferta.url,
        imagens: imagensDoGrupo(lista),
        todas: comUnidade.map((c) => ({ ...c.oferta, unitario: round2(c.unitario) })),
      },
    });
  }

  return resultado.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

/** Menor preço de cada fonte, do mais barato ao mais caro, SEM dizer qual é a fonte (regra do negócio nº 1). */
function comparacaoAnonima(comUnidade) {
  const porLoja = new Map();
  for (const c of comUnidade) {
    const atual = porLoja.get(c.oferta.loja);
    if (!atual || c.unitario < atual) porLoja.set(c.oferta.loja, c.unitario);
  }
  const precos = [...porLoja.values()].sort((a, b) => a - b).map(round2);
  return precos.map((preco, i) => ({ rotulo: `Fonte ${i + 1}`, preco, diferenca: round2(preco - precos[0]) }));
}

/** Todas as imagens das ofertas do grupo (sem repetir). Ficam só no uso interno: o cliente recebe /api/imagem. */
function imagensDoGrupo(lista) {
  const urls = lista.flatMap((o) => [...(Array.isArray(o.imagens) ? o.imagens : []), o.imagem]).filter((u) => typeof u === 'string' && /^https:\/\//.test(u));
  return [...new Set(urls)];
}

export function precoValido(valor) {
  return typeof valor === 'number' && Number.isFinite(valor) && valor > 0;
}

/** Preço por litro (bebidas) ou por quilo (alimentos), para comparar tamanhos diferentes. */
export function precoPorMedida(precoUnitario, medida) {
  const valor = round2((precoUnitario / medida.valor) * 1000);
  return medida.unidade === 'ml' ? { precoPorLitro: valor } : { precoPorQuilo: valor };
}

/** Ordena uma lista de itens: 'nome' (padrão), 'preco', 'preco-medida' (por litro/quilo). */
export function ordenar(itens, ordem = 'nome') {
  const medida = (i) => i.precoPorLitro ?? i.precoPorQuilo ?? Infinity;
  const por = {
    preco: (a, b) => a.preco - b.preco,
    'preco-medida': (a, b) => medida(a) - medida(b),
    nome: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR'),
  };
  // Object.hasOwn: "__proto__", "constructor" etc. não podem escolher a função de ordenação.
  const funcao = typeof ordem === 'string' && Object.hasOwn(por, ordem) ? por[ordem] : por.nome;
  return [...itens].sort(funcao);
}

/** Versão que pode ir para o site: sem loja, sem link da loja. */
export function paraCliente(itens) {
  return itens.map(({ _interno, ...publico }) => ({
    ...publico,
    // Imagens passam pelo nosso endereço: o cliente não vê o endereço da loja. Sem imagem: imagem padrão.
    imagens: (_interno?.imagens || []).map((_, n) => `/api/imagem?c=${encodeURIComponent(publico.chave)}&n=${n}`),
    semImagem: !(_interno?.imagens || []).length,
  }));
}

/** Deixa "2 litros", "2 Lt", "2L" e "2,5 l" iguais ("2l", "2,5l") para a busca achar a mesma medida. */
export function normalizarBusca(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/(\d+)\.(\d+)/g, '$1,$2')
    .replace(/(\d+(?:,\d+)?)\s*(?:litros?|lts?|l)\b/g, '$1l')
    .replace(/(\d+)\s*ml\b/g, '$1ml')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buscar(itens, termo) {
  const palavras = normalizarBusca(termo).split(' ').filter(Boolean);
  if (palavras.length === 0) return itens;
  return itens.filter((item) => {
    const alvo = normalizarBusca(`${item.nome} ${item.chave}`);
    return palavras.every((palavra) => alvo.includes(palavra));
  });
}

// O nome mostrado não pode depender de qual loja ganhou; usa o conjunto de nomes do grupo.
function nomeExibicao(id, nomesOriginais) {
  if (id.origem !== 'refrigerante') {
    // Produto genérico/EAN: usa o nome mais curto e limpo entre as lojas (sem depender de qual ganhou).
    const nomes = [...nomesOriginais].map((n) => n.trim().replace(/\s+/g, ' ')).sort((a, b) => a.length - b.length || a.localeCompare(b, 'pt-BR'));
    return nomes[0];
  }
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
  const tipo = nomesOriginais.some((n) => /refrigerante/i.test(n)) ? 'Refrigerante ' : '';
  return `${tipo}${marca}${sabor} ${linha} ${medida}`;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
