// Cabeçalhos de segurança (issue #90). Usados pelo servidor local e copiados em vercel.json
// (o teste test/seguranca-cabecalhos.test.js garante que os dois são iguais).
export const CABECALHOS_SEGURANCA = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  // A página tem script e estilo dentro do próprio HTML; imagens podem vir de https; o CEP é consultado no ViaCEP.
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://viacep.com.br; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};
