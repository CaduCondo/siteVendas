# siteVendas · Comparador de preços de mercado

Mostra, para cada produto, **o menor preço** entre Pão de Açúcar, Carrefour, Giga, Tenda Atacado,
Atacadão, Amazon e Mercado Livre, **sem mostrar ao cliente de qual loja é**.

> 🚧 **Em construção.** A fase 1 (comparar e mostrar o menor preço) já roda com preços de amostra. A coleta automática e a compra são as próximas fases.

<p align="center"><img src="docs/img/busca.jpg" width="760" alt="Busca por coca mostrando o menor preço de cada produto, preço por litro e a economia"></p>

## Qualidade desde o primeiro dia

- **BDD com Playwright** em três frentes: API, web e celular (`features/api`, `features/web`, `features/mobile`).
- **Testes das regras** do comparador: normalização de nomes, preço por litro ou kg, packs por unidade e a garantia de que o cliente nunca vê a loja.
- **CI no GitHub Actions** e **teste de fumaça em produção** depois de cada publicação.

```mermaid
flowchart LR
  O[Ofertas por loja<br>data/*.json] --> N[Normalização<br>mesmo produto, mesma chave]
  N --> C[Comparação<br>menor preço]
  C --> P[paraCliente<br>remove a loja]
  P --> API[API /produtos]
  API --> WEB[Site: web e celular]
```

Regras da fase 1:
- Só entra produto que exista em **pelo menos um dos 5 mercados**. Item que só existe na Amazon/Mercado Livre fica de fora.
- Amazon e Mercado Livre entram na comparação de preço quando o produto também existe em algum mercado.
- Cada loja entrega, cobra frete e emite a própria nota. O sistema só compara.

## Rodar

```bash
npm install
npm start      # http://localhost:3000  (página de demonstração)
npm test       # regras do comparador
npm run bdd    # testes BDD: API + web + celular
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
