// Validações e máscaras compartilhadas: a tela usa para avisar na hora; o servidor usa de novo (nunca confia só na tela).
export const soDigitos = (v) => String(v ?? '').replace(/\D/g, '');

// ---- CPF ----
export function cpfValido(cpf) {
  const d = soDigitos(cpf);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  const dig = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    const r = (soma * 10) % 11;
    return r === 10 ? 0 : r;
  };
  return dig(9) === Number(d[9]) && dig(10) === Number(d[10]);
}
export function mascaraCpf(v) {
  const d = soDigitos(v).slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2');
}
export const erroCpf = (v) => (!soDigitos(v) ? 'Informe o CPF.' : cpfValido(v) ? '' : 'CPF inválido.');

// ---- e-mail ----
export const erroEmail = (v) => (!String(v ?? '').trim() ? 'Informe o e-mail.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim()) ? '' : 'E-mail inválido: precisa ter @ e um domínio (ex.: nome@site.com).');

// ---- celular: 55 (XX) XXXXX-XXXX ----
export function mascaraCelular(v) {
  let d = soDigitos(v);
  if (!d) return '';
  if (!d.startsWith('55')) d = '55' + d;
  d = d.slice(0, 13);
  const [, pais, ddd, p1, p2] = d.match(/^(\d{0,2})(\d{0,2})(\d{0,5})(\d{0,4})$/);
  return `${pais}${ddd ? ` (${ddd}` : ''}${ddd.length === 2 ? ')' : ''}${p1 ? ` ${p1}` : ''}${p2 ? `-${p2}` : ''}`;
}
export const celularValido = (v) => /^55[1-9]\d9\d{8}$/.test(soDigitos(v));
export const erroCelular = (v) => (!soDigitos(v) ? 'Informe o celular.' : celularValido(v) ? '' : 'Celular inválido. Use o formato 55 (XX) XXXXX-XXXX.');

// ---- CEP: XXXXX-XXX ----
export const mascaraCep = (v) => soDigitos(v).slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2');
export const erroCep = (v) => (!soDigitos(v) ? 'Informe o CEP.' : /^\d{8}$/.test(soDigitos(v)) ? '' : 'CEP inválido: são 5 números, hífen e mais 3 números (ex.: 05396-220).');

// ---- cartão ----
export const mascaraCartao = (v) => soDigitos(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
export const erroCartao = (v) => (!soDigitos(v) ? 'Informe o número do cartão.' : /^\d{16}$/.test(soDigitos(v)) ? '' : 'Número do cartão inválido: são 16 números.');
export function mascaraValidade(v) {
  const d = soDigitos(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}
/** Validade MM/AA: mês de 1 a 12 e não vencida (vale até o fim do mês). `agora` existe para os testes. */
export function erroValidade(v, agora = new Date()) {
  const d = soDigitos(v);
  if (!d) return 'Informe a validade.';
  if (d.length !== 4) return 'Validade inválida: use MM/AA.';
  const mes = Number(d.slice(0, 2));
  const ano = 2000 + Number(d.slice(2));
  if (mes < 1 || mes > 12) return 'Mês inválido: use de 01 a 12.';
  const anoAtual = agora.getFullYear();
  if (ano < anoAtual || (ano === anoAtual && mes < agora.getMonth() + 1)) return 'Cartão vencido.';
  return '';
}
export const erroCvv = (v) => (!soDigitos(v) ? 'Informe o CVV.' : /^\d{3}$/.test(soDigitos(v)) ? '' : 'CVV inválido: são 3 números.');
export const erroObrigatorio = (v, msg) => (String(v ?? '').trim() ? '' : msg);
export const erroUf = (v) => (/^[A-Za-z]{2}$/.test(String(v ?? '').trim()) ? '' : 'Informe o estado (UF), ex.: SP.');
