# language: pt
@web
Funcionalidade: Buscar produtos e montar a lista de compras
  Para fazer compras sem precisar comparar preços
  Quero ver sempre o menor preço de cada item

  Contexto:
    Dado que eu abro a página inicial

  Cenário: A página inicial mostra produtos com preço
    Então vejo produtos na lista de resultados
    E todo produto mostra um preço em reais

  Cenário: Buscar por um produto
    Quando eu busco por "pepsi"
    Então vejo o produto "Refrigerante Pepsi Original 2L" com o preço "R$ 9,59"

  Cenário: Busca sem resultado
    Quando eu busco por "xyzinexistente"
    Então vejo a mensagem "Nenhum produto encontrado."

  Cenário: Adicionar dois itens e ver o total
    Quando eu busco por "coca original 2l"
    E eu adiciono "Refrigerante Coca-Cola Original 2L" à lista
    E eu adiciono "Refrigerante Coca-Cola Original 2L" à lista
    Então minha lista tem 1 item
    E o total da lista é "R$ 21,98"

  Cenário: A página não revela a loja
    Então a página não menciona nenhuma loja

  Cenário: Preço por litro aparece no produto
    Quando eu busco por "coca original 2l"
    Então vejo o preço por litro "R$ 5,50 / litro" no produto "Refrigerante Coca-Cola Original 2L"

  Cenário: Ordenar pelo menor preço por litro
    Quando eu busco por "coca original"
    E eu ordeno por "Menor preço por litro/kg"
    Então o primeiro produto é "Refrigerante Coca-Cola Original 2,5L"

  Cenário: Busca por "2 litros" encontra o produto de 2L (#43)
    Quando eu busco por "coca original 2 litros"
    Então vejo o produto "Refrigerante Coca-Cola Original 2L" com o preço "R$ 10,99"
