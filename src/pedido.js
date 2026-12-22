// Carrinho e pedido. Sem banco ainda (issue #8): o servidor não guarda nada; ele CONFERE os preços na hora
// e devolve o pedido, que a tela guarda. O preço que vale é sempre o que o servidor calcula agora.
import { comparar } from './comparar.js';
import { cobrar, validarPagamento } from './pagamento.js';
import { erroCpf, erroEmail, erroCelular, erroCep, erroObrigatorio, erroUf, soDigitos } from '../public/validacao.js';

export const FRETE_SIMULADO = 9.9;
export const FRETE_GRATIS_ACIMA = 150;
export const MAX_QTD = 99;
const round2 = (n) => Math.round(n * 100) / 100;

/** Confere cada item do carrinho com o menor preço de agora e separa em entregas (uma por fonte, sem dizer qual). */
export function conferirCarrinho(entrada, produtos) {
  const porChave = new Map(produtos.map((p) => [p.chave, p]));
  const itens = [];
  const avisos = [];
  for (const e of Array.isArray(entrada) ? entrada : []) {
    const p = porChave.get(e?.chave);
    const qtdPedida = Math.floor(Number(e?.qtd));
    if (!p || !(qtdPedida >= 1)) {
      itens.push({ chave: String(e?.chave ?? ''), nome: p?.nome ?? 'Produto indisponível', qtd: 0, indisponivel: true });
      avisos.push(`${p?.nome ?? 'Um produto'} não está mais disponível e saiu do carrinho.`);
      continue;
    }
    const minimo = p.quantidadeMinima || 1;
    let qtd = Math.min(qtdPedida, MAX_QTD);
    if (qtd < minimo) qtd = minimo;
    if (qtd !== qtdPedida) avisos.push(`${p.nome}: quantidade ajustada para ${qtd}.`);
    const preco = p.preco;
    if (e.precoVisto != null && round2(Number(e.precoVisto)) !== preco) {
      avisos.push(`${p.nome}: o preço mudou de R$ ${Number(e.precoVisto).toFixed(2).replace('.', ',')} para R$ ${preco.toFixed(2).replace('.', ',')}.`);
    }
    itens.push({ chave: p.chave, nome: p.nome, qtd, preco, subtotal: round2(preco * qtd), _fonte: p._interno.loja });
  }
  const validos = itens.filter((i) => !i.indisponivel);

  const grupos = new Map();
  for (const i of validos) {
    if (!grupos.has(i._fonte)) grupos.set(i._fonte, []);
    grupos.get(i._fonte).push(i);
  }
  const entregas = [...grupos.values()].map((lista, n) => {
    const subtotal = round2(lista.reduce((s, i) => s + i.subtotal, 0));
    const frete = subtotal >= FRETE_GRATIS_ACIMA ? 0 : FRETE_SIMULADO;
    return {
      rotulo: `Entrega ${n + 1}`,
      itens: lista.map(({ chave, nome, qtd, subtotal: st }) => ({ chave, nome, qtd, subtotal: st })),
      subtotal, frete, total: round2(subtotal + frete),
      prazo: '1 a 3 dias úteis (estimativa)',
    };
  });

  const subtotal = round2(validos.reduce((s, i) => s + i.subtotal, 0));
  const frete = round2(entregas.reduce((s, e) => s + e.frete, 0));
  return {
    itens: itens.map(({ _fonte, ...publico }) => publico),
    entregas, subtotal, frete, total: round2(subtotal + frete), avisos,
    freteSimulado: true,
  };
}

export function validarPedido({ cliente, endereco }) {
  const erros = {};
  const poe = (campo, msg) => { if (msg) erros[campo] = msg; };
  poe('nome', erroObrigatorio(cliente?.nome, 'Informe seu nome completo.'));
  poe('cpf', erroCpf(cliente?.cpf));
  poe('email', erroEmail(cliente?.email));
  poe('celular', erroCelular(cliente?.celular));
  poe('cep', erroCep(endereco?.cep));
  poe('rua', erroObrigatorio(endereco?.rua, 'Informe a rua.'));
  poe('numeroCasa', erroObrigatorio(endereco?.numero, 'Informe o número.'));
  poe('bairro', erroObrigatorio(endereco?.bairro, 'Informe o bairro.'));
  poe('cidade', erroObrigatorio(endereco?.cidade, 'Informe a cidade.'));
  poe('uf', erroUf(endereco?.uf));
  return erros;
}

export function numeroDoPedido(agora = Date.now()) {
  return `SV-${agora.toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0')}`;
}

/** Cria o pedido: confere o carrinho, valida os dados, cobra no gateway (simulado) e devolve o resultado. */
export async function criarPedido(corpo, produtos) {
  const carrinho = conferirCarrinho(corpo?.itens, produtos);
  const erros = { ...validarPedido(corpo || {}), ...validarPagamento(corpo?.pagamento) };
  if (!carrinho.entregas.length) erros.carrinho = 'O carrinho está vazio.';
  if (Object.keys(erros).length) return { status: 400, corpo: { erros } };
  // Preço mudou desde que o cliente viu: não cobra; mostra o novo total para ele confirmar.
  if (carrinho.avisos.some((a) => a.includes('o preço mudou'))) return { status: 409, corpo: { erro: 'Os preços mudaram. Confira o novo total.', carrinho } };

  const pg = corpo.pagamento;
  const cobranca = await cobrar({ tipo: pg.tipo, valor: carrinho.total, cartao: pg });
  const base = {
    numero: numeroDoPedido(),
    criadoEm: new Date().toISOString(),
    cliente: { nome: corpo.cliente.nome.trim(), email: corpo.cliente.email.trim(), cpf: soDigitos(corpo.cliente.cpf), celular: soDigitos(corpo.cliente.celular) },
    endereco: {
      cep: soDigitos(corpo.endereco.cep), rua: corpo.endereco.rua, numero: corpo.endereco.numero, complemento: corpo.endereco.complemento || '',
      bairro: corpo.endereco.bairro, cidade: corpo.endereco.cidade, uf: corpo.endereco.uf.toUpperCase(), pais: corpo.endereco.pais || 'Brasil',
    },
    itens: carrinho.itens, subtotal: carrinho.subtotal, frete: carrinho.frete, total: carrinho.total, freteSimulado: true,
    pagamento: { tipo: pg.tipo, status: cobranca.status, final: cobranca.final ?? null, codigoPix: cobranca.codigo ?? null },
  };
  if (cobranca.status === 'recusado') {
    return { status: 402, corpo: { erro: cobranca.motivo, pedido: { ...base, status: 'recusado', entregas: [] } } };
  }
  const confirmado = cobranca.status === 'aprovado';
  const entregas = carrinho.entregas.map((e) => ({ ...e, status: confirmado ? 'Pedido confirmado, aguardando envio' : 'Aguardando pagamento' }));
  return { status: 201, corpo: { pedido: { ...base, status: confirmado ? 'confirmado' : 'aguardando_pagamento', entregas } } };
}
