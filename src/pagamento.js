// Gateway de pagamento SIMULADO (decisão do CaDu em 22/12/2026: simulador por enquanto).
// Mesma interface que um gateway real terá: cobrar({ tipo, valor, cartao }) -> { status, motivo?, codigo? }.
// Trocar por Mercado Pago/Pagar.me etc. é criar outro arquivo com esta função; a tela não muda.
// Nunca guarda nem registra número de cartão: só os 4 últimos dígitos voltam na resposta.
export const CARTOES_TESTE = {
  aprovado: '4242424242424242',
  recusado: '4000000000000002',
};

const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');

export function validarPagamento(pagamento) {
  const erros = {};
  if (!pagamento || !['cartao', 'pix'].includes(pagamento.tipo)) {
    erros.pagamento = 'Escolha cartão ou Pix.';
    return erros;
  }
  if (pagamento.tipo === 'cartao') {
    const numero = soDigitos(pagamento.numero);
    if (!Object.values(CARTOES_TESTE).includes(numero)) erros.numero = 'Cartão inválido. Neste ambiente de teste use um cartão de teste.';
    if (!/^(0[1-9]|1[0-2])\/?\d{2}$/.test(String(pagamento.validade ?? '').replace(/\s/g, ''))) erros.validade = 'Validade inválida (MM/AA).';
    if (!/^\d{3,4}$/.test(soDigitos(pagamento.cvv))) erros.cvv = 'CVV inválido.';
    if (!String(pagamento.titular ?? '').trim()) erros.titular = 'Informe o nome impresso no cartão.';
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
