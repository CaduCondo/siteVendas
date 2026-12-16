# siteVendas · Comparador de preços de mercado

Mostra, para cada produto, **o menor preço** entre Pão de Açúcar, Carrefour, Giga, Tenda Atacado,
Atacadão, Amazon e Mercado Livre, **sem mostrar ao cliente de qual loja é**.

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
