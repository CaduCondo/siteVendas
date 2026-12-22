# O que dá para pegar de cada loja sem ajuda delas

Teste feito em 15/12/2026, abrindo a busca pública de cada site ("coca cola 2l"), sem login.

| Loja | Resultado | Observações |
|---|---|---|
| Pão de Açúcar | ✅ Preço visível na busca | Mostra preço "de/por" e "sem estoque". Preço muda por loja/CEP. |
| Giga Atacado | ✅ Preço visível na busca | Tem preço normal e preço "no App" (máx. 50 un.). Site em VTEX. |
| Tenda Atacado | ✅ Preço visível na busca | Tem preço normal e preço "Cartão Tenda / a partir de N un.". |
| Atacadão | ✅ Preço visível na busca | Preço normal e preço de atacado ("a partir de 6 unid."). Usa CEP padrão (Vila Maria, SP). |
| Carrefour | ⚠️ Bloqueou | Página de verificação anti-robô (Cloudflare). Não tentamos contornar. |
| Amazon | ❌ Não testado daqui | Bloqueado no navegador de teste. Caminho oficial: Amazon Creators/PA-API (exige conta de afiliado). |
| Mercado Livre | ❌ Não testado daqui | Bloqueado no navegador de teste. Caminho oficial: API pública do Mercado Livre (exige app cadastrado). |

## Pontos de atenção

- **Preço depende do CEP/loja.** Pão de Açúcar e Atacadão mudam preço e estoque por região. O coletor precisa fixar um CEP por cliente/região.
- **Três tipos de preço:** normal, condicional (app, cartão da loja, leve N) e promoção do dia. Por padrão o comparador usa só o preço normal, que qualquer cliente consegue. O condicional pode ser ligado com `usarPrecoCondicional`.
- **Termos de uso:** copiar preços públicos em pequena escala é comum, mas coleta automática em volume pode violar os termos dos sites e levar a bloqueio. Antes de rodar coleta frequente, vale ler os termos de cada loja ou buscar parceria/afiliação (Amazon e Mercado Livre têm programas oficiais).
- **Kits e combos** ("Kit Coca + Fanta", "Pack 2x2L misto") ficam fora da comparação, porque não têm equivalente direto.

## Coleta de 22/12/2026 (catálogo além de refrigerantes)
Lida pelo navegador do CaDu (Chrome conectado), só nas buscas públicas, sem login, ritmo baixo, CEP padrão de cada site:
- **Tenda Atacado** (`/busca?q=`): arroz, feijão, leite, óleo, açúcar. Preço normal = primeiro preço do cartão; ignorado "No Cartão Tenda" e "a partir de N unidades".
- **Atacadão** (`/s?q=`): arroz, feijão, açúcar, óleo. Preço normal = o preço depois de "ou" quando o cartão mostra "A partir de N unid." (preço de atacado ignorado).
- Pendente: Pão de Açúcar, Giga e Carrefour para as mesmas categorias, imagens dos produtos (os endereços de imagem trazem parâmetros que a ferramenta do navegador bloqueia) e mais categorias (limpeza, higiene, bebidas, hortifrúti).
- As listas ficam em `data/coleta/<loja>.txt` e viram `data/ofertas-coleta.json` com `node tools/importar-coleta.mjs`.
