---
name: adicionar-loja
description: Use para criar ou ajustar o coletor de preços de uma loja (Pão de Açúcar, Carrefour, Giga, Tenda, Atacadão, Amazon, Mercado Livre).
---
# Adicionar/ajustar coletor de loja

1. Leia `docs/fontes.md` (o que já se sabe da loja) e `src/lojas.js`.
2. Prefira, nesta ordem: API **oficial** ou programa de afiliados/parceria > dados estruturados da página pública (JSON-LD) > leitura do HTML público.
3. **Não** use APIs internas não documentadas, não passe por CAPTCHA/anti-robô, não faça login, não rode em alta frequência.
4. Saída padrão (ver `src/comparar.js`): `{ loja, nome, preco, precoCondicional?, disponivel, url, coletadoEm }` + CEP usado.
5. Fixe um CEP por região e registre-o na coleta.
6. Crie fixtures (HTML/JSON salvo) e teste unitário do parser em `test/`. Cenário BDD só se mudar o que o cliente vê.
7. Atualize `docs/fontes.md` com data, resultado e limitações.
