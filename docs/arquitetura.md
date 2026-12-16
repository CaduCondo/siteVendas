# Arquitetura do siteVendas

Os diagramas abaixo usam Mermaid (o GitHub desenha sozinho). **Hoje** existe só a parte marcada "fase 1".
O resto é o alvo; cada pedaço vira issue no backlog.

## 1. Topologia (por quais sistemas o nosso sistema passa)

```mermaid
flowchart LR
  subgraph Cliente
    C1[Navegador<br/>desktop]
    C2[Celular<br/>web / app futuro]
  end

  subgraph Vercel["Vercel (hospedagem)"]
    WEB[Site / página<br/>public/]
    API[API de produtos<br/>api/produtos.js]
    PREV[Preview por PR<br/>homologação]
  end

  subgraph Dados["Neon (Postgres)"]
    DB[(ofertas, produtos,<br/>histórico de preços,<br/>pedidos)]
  end

  subgraph Coleta["Coletor de preços (fase 2)"]
    SCH[Agendador<br/>GitHub Actions ou Vercel Schedules]
    COL[Coletores por loja<br/>+ normalização]
  end

  subgraph Lojas["Lojas (fora do nosso controle)"]
    L1[Pão de Açúcar]
    L2[Carrefour]
    L3[Giga]
    L4[Tenda]
    L5[Atacadão]
    L6[Amazon]
    L7[Mercado Livre]
  end

  subgraph Futuro["Fase 3: comprar"]
    PAG[Pagamento<br/>Pix / cartão]
    ORD[Orquestrador de pedidos<br/>1 pedido por loja]
    NOT[Avisos<br/>e-mail / WhatsApp]
  end

  C1 & C2 --> WEB --> API --> DB
  SCH --> COL --> DB
  COL -. lê páginas públicas / APIs oficiais .-> Lojas
  C1 & C2 -.-> PAG -.-> ORD
  ORD -.-> Lojas
  ORD -.-> DB
  ORD -.-> NOT
  PREV --- API
```

Linhas pontilhadas = ainda não existe.

## 2. Fluxo: o cliente procura um produto (fase 1, já funciona com dados de amostra)

```mermaid
sequenceDiagram
  actor U as Cliente
  participant W as Página
  participant A as API /api/produtos
  participant N as normalizar + comparar
  participant D as Ofertas (JSON hoje, Postgres depois)
  U->>W: digita "coca zero 2l"
  W->>A: GET /api/produtos?q=...
  A->>D: lê ofertas de todas as lojas
  A->>N: agrupa pelo mesmo produto, ignora kit e sem estoque
  N-->>A: menor preço de cada produto (loja só em _interno)
  A-->>W: nome, preço, quantas lojas comparadas (SEM loja)
  W-->>U: mostra o menor preço
```

## 3. Fluxo: coleta de preços (fase 2)

```mermaid
flowchart TD
  A[Agendador dispara] --> B[Para cada loja e CEP]
  B --> C{Há API oficial<br/>ou parceria?}
  C -- sim --> D[Usa a API]
  C -- não --> E[Lê página pública<br/>baixa frequência]
  E --> F{Bloqueio/CAPTCHA?}
  F -- sim --> G[Para, registra e avisa:<br/>precisa de parceria]
  F -- não --> H
  D --> H[Normaliza nome → chave do produto]
  H --> I[Grava oferta + histórico<br/>com CEP e data]
  I --> J[Alerta se preço mudou demais<br/>ou produto sumiu]
```

## 4. Fluxo: comprar (fase 3, só desenho)

```mermaid
sequenceDiagram
  actor U as Cliente
  participant S as siteVendas
  participant P as Pagamento
  participant O as Orquestrador
  participant L as Lojas vencedoras (1 a N)
  U->>S: fecha a lista
  S->>S: reconfere o menor preço de cada item
  S->>P: cobra o cliente
  P-->>S: pago
  S->>O: separa o pedido por loja
  O->>L: faz o pedido em cada loja (parceria/API)
  L-->>O: confirmação, frete, NF própria
  loop acompanhamento
    O->>L: consulta status da entrega
    O-->>U: avisa cada entrega (3 entregas = 3 avisos)
  end
```

## 5. Fluxo de desenvolvimento (backlog → produção)

```mermaid
flowchart LR
  I[Issue no backlog] --> F[branch feature/NN]
  F --> T[escreve .feature BDD]
  T --> K[código]
  K --> PR[PR → develop]
  PR --> CI{CI: npm test + npm run bdd}
  CI -- falhou --> K
  CI -- passou --> M[merge em develop]
  M --> H[preview: testes em homologação]
  H --> R[PR develop → main]
  R --> PROD[produção]
  PROD --> S[teste de fumaça em produção]
  S --> I
```

## Modelo de dados (alvo, Postgres)

```mermaid
erDiagram
  LOJA ||--o{ OFERTA : publica
  PRODUTO ||--o{ OFERTA : "mesma chave"
  OFERTA ||--o{ HISTORICO_PRECO : registra
  USUARIO ||--o{ PEDIDO : faz
  PEDIDO ||--o{ PEDIDO_LOJA : "1 por loja"
  PEDIDO_LOJA ||--o{ ITEM : contem
  PEDIDO_LOJA ||--o| ENTREGA : acompanha
  PRODUTO ||--o{ ITEM : vira
```
