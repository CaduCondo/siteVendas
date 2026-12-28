# language: pt
@api
Funcionalidade: Seções do mercado e promoções
  Para achar produtos pelo menu e ver as melhores ofertas na home

  Cenário: A seção Mercearia traz arroz e feijão, sem refrigerante (#80)
    Quando eu consulto a API de produtos da seção "mercearia"
    Então a resposta traz pelo menos 10 itens
    E nenhum item da resposta é um refrigerante

  Cenário: A seção Bebidas traz os refrigerantes (#80)
    Quando eu consulto a API de produtos da seção "bebidas"
    Então a resposta traz pelo menos 1 itens

  Cenário: Promoções só trazem produtos com preço bem abaixo dos outros (#81)
    Quando eu consulto a API de promoções
    Então a resposta traz pelo menos 1 itens
    E todo item da resposta tem desconto de pelo menos 8%

  @smoke
  Cenário: As promoções não revelam a loja (#81)
    Quando eu consulto a API de promoções
    Então a resposta não revela nenhuma loja

  Cenário: Promoções podem vir ordenadas pela maior diferença em reais (#85)
    Quando eu consulto a API de promoções ordenadas por reais
    Então a resposta traz pelo menos 1 itens
    E a economia dos itens da resposta vem da maior para a menor
