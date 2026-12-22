// Entrega a imagem do produto pelo nosso endereço, para o cliente nunca ver o endereço da loja.
// Só busca endereços https que estão nos dados coletados (nunca um endereço digitado pelo cliente).
const MAX_BYTES = 3 * 1024 * 1024;

export const IMAGEM_PADRAO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#eef1f4"/><g fill="none" stroke="#9aa5b1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><rect x="45" y="55" width="110" height="90" rx="10"/><circle cx="80" cy="88" r="10"/><path d="M50 140l40-36 30 26 18-14 22 20"/></g></svg>`;

export async function buscarImagem(produto, n) {
  const url = produto?._interno?.imagens?.[Number(n)];
  if (!url) return null;
  const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(8000) });
  const tipo = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\//.test(tipo)) return null;
  const corpo = Buffer.from(await r.arrayBuffer());
  if (corpo.length > MAX_BYTES) return null;
  return { tipo, corpo };
}
