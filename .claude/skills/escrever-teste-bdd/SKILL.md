---
name: escrever-teste-bdd
description: Use para escrever ou alterar testes BDD (Gherkin em português) de API, web ou mobile no siteVendas.
---
# Escrever teste BDD

- Arquivos: `features/api|web|mobile/<assunto>.feature` e passos em `features/steps/*.js`. Primeira linha: `# language: pt`.
- Palavras: Funcionalidade, Contexto, Cenário, Dado, Quando, Então, E.
- Tag por camada: `@api`, `@web`, `@mobile`. Cada pasta já vira um projeto do Playwright.
- Um cenário = um comportamento que o cliente percebe. Texto de negócio, sem detalhe técnico (nada de "clica no seletor").
- Seletores: `data-testid` no HTML (`getByTestId`). Evite CSS frágil.
- Passos que não usam `page`/`request` precisam do primeiro argumento `({})`.
- Reuse passos existentes antes de criar novos. Passos de web servem também para mobile.
- Rodar: `npm run bdd:api | bdd:web | bdd:mobile`; para ver: `npm run bdd:ver`.
- Dados: a API usa `data/ofertas-amostra.json`. Se o preço de referência mudar, atualize o cenário junto.
- Regra sempre testada: a resposta/página não pode revelar nome de loja.
