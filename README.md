# siteVendas · Comparador de preços de mercado

Mostra, para cada produto, **o menor preço** entre Pão de Açúcar, Carrefour, Giga, Tenda Atacado,
Atacadão, Amazon e Mercado Livre, **sem mostrar ao cliente de qual loja é**.

> 🚧 **Em construção (versão 0.6.0).** A fase 1 já roda de ponta a ponta com preços de amostra e pagamento simulado: catálogo, busca, detalhe do produto, carrinho, cadastro, endereços e pagamento. Dados reais das lojas (fase 2) e compra de verdade (fase 3) são as próximas etapas.
>
> 🔗 **[Abrir a demonstração](https://sitevendas-seven.vercel.app)**

<p align="center"><img src="docs/img/inicio.jpg" width="760" alt="Tela inicial com ofertas abaixo dos outros preços, busca e o carrinho ao lado"></p>

## O que já funciona

- **Catálogo e busca**: arroz, feijão, leite, óleo, açúcar, refrigerantes e mais, com ordenação, preço por litro ou kg e a economia em relação às outras fontes.
- **Ofertas e seções**: menu de seções do mercado e vitrine de promoções na tela inicial.
- **Detalhe do produto** com a comparação anônima ("Fonte 1, 2, 3"): o cliente nunca vê de qual loja é.
- **Carrinho** com quantidade digitável (− e +) e frete estimado.
- **Checkout**: cadastro do cliente com validação, vários endereços com nome e um padrão, e pagamento por cartão (com opção de guardar) ou Pix, num simulador de gateway.
- **Primeira coleta manual** de preços de duas lojas (`data/coleta/`, `tools/importar-coleta.mjs`).

## Qualidade desde o primeiro dia

- **81 cenários BDD com Playwright** em três frentes: 25 de API, 53 web e 3 no celular (`features/api`, `features/web`, `features/mobile`).
- **64 testes das regras** do comparador e do checkout: normalização de nomes, preço por litro ou kg, packs por unidade, validação de pagamento e a garantia de que o cliente nunca vê a loja.
- **CI no GitHub Actions** com relatório, e **teste de fumaça em produção** depois de cada publicação.

```mermaid
flowchart LR
  O[Ofertas por loja<br>data/*.json] --> N[Normalização<br>mesmo produto, mesma chave]
  N --> C[Comparação<br>menor preço]
  C --> P[paraCliente<br>remove a loja]
  P --> API[API: produtos, seções,<br>carrinho, pedido]
  API --> WEB[Site: web e celular]
  WEB --> PG[Pagamento simulado<br>cartão ou Pix]
```

Regras da fase 1:
- Só entra produto que exista em **pelo menos um dos 5 mercados**. Item que só existe na Amazon/Mercado Livre fica de fora.
- Amazon e Mercado Livre entram na comparação de preço quando o produto também existe em algum mercado.
- Cada loja entrega, cobra frete e emite a própria nota. O sistema só compara.

## Rodar

```bash
npm install
npm start      # http://localhost:3000  (página de demonstração)
npm test       # 64 testes das regras
npm run bdd    # 81 cenários BDD: API + web + celular
```

Ver os testes rodando no seu computador: `npm run bdd:ver` (veja `docs/testes.md`).

## Documentação
- `CLAUDE.md` regras do negócio, fluxo de desenvolvimento e convenções
- `docs/arquitetura.md` topologia e fluxos (diagramas)
- `docs/decisoes.md` Vercel, banco de dados e testes
- `docs/fontes.md` o que cada loja permite
- Backlog: [Issues](https://github.com/CaduCondo/siteVendas/issues). Branches: `main` (produção) e `develop` (integração).

## Como funciona

1. **Ofertas** (`data/*.json`): o que cada loja mostra (nome, preço, preço condicional, link, data).
2. **Normalização** (`src/normalizar.js`): transforma "Coca Cola Sem Açúcar Pet 2 Litros" e
   "Coca-Cola Zero Açúcar 2L" na mesma chave `coca-cola|zero|2000ml`.
3. **Comparação** (`src/comparar.js`): agrupa por chave, ignora sem estoque, escolhe o mais barato.
   A loja vencedora fica em `_interno` e é removida por `paraCliente()` antes de ir para o site.

`data/ofertas-amostra.json` tem preços reais coletados à mão em 15/12/2026, só para testar.
Veja `docs/fontes.md` para o que cada loja permite.
