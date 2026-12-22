// Gateway de pagamento SIMULADO (decisão do CaDu em 22/12/2026: simulador por enquanto).
// Mesma interface que um gateway real terá: cobrar({ tipo, valor, cartao }) -> { status, motivo?, codigo? }.
// Trocar por Mercado Pago/Pagar.me etc. é criar outro arquivo com esta função; a tela não muda.
// Nunca guarda nem registra número de cartão: só os 4 últimos dígitos voltam na resposta.
export const CARTOES_TESTE = {
  aprovado: '4242424242424242',
  recusado: '4000000000000002',
};

import { soDigitos, erroCartao, erroValidade, erroCvv, erroObrigatorio } from '../public/validacao.js';

export function validarPagamento(pagamento, agora = new Date()) {
  const erros = {};
  if (!pagamento || !['cartao', 'pix'].includes(pagamento.tipo)) {
    erros.pagamento = 'Escolha cartão ou Pix.';
    return erros;
  }
  if (pagamento.tipo === 'cartao') {
    const poe = (campo, msg) => { if (msg) erros[campo] = msg; };
    poe('numero', erroCartao(pagamento.numero) || (Object.values(CARTOES_TESTE).includes(soDigitos(pagamento.numero)) ? '' : 'Neste ambiente de teste use um cartão de teste.'));
    poe('titular', erroObrigatorio(pagamento.titular, 'Informe o nome impresso no cartão.'));
    poe('validade', erroValidade(pagamento.validade, agora));
    poe('cvv', erroCvv(pagamento.cvv));
  }
  return erros;
}

export async function cobrar({ tipo, valor, cartao }) {
  if (!(valor > 0)) return { status: 'recusado', motivo: 'Valor inválido.' };
  if (tipo === 'pix') {
    return { status: 'pendente', codigo: `PIX-SIMULADO-${Date.now().toString(36).toUpperCase()}`, final: null };
  }
  const numero = soDigitos(cartao?.numero);
  const final = numero.slice(-4);
  if (numero === CARTOES_TESTE.aprovado) return { status: 'aprovado', final };
  return { status: 'recusado', motivo: 'Pagamento recusado pelo emissor (simulado).', final };
}
