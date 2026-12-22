# language: pt
@api
Funcionalidade: Detalhe do produto, carrinho e pedido na API
  Para comprar com segurança
  O servidor confere o menor preço na hora e nunca revela a loja

  Cenário: Detalhe traz informações, imagem e comparação anônima
    Quando eu consulto o detalhe do produto "coca-cola|original|2000ml"
    Então a resposta é bem-sucedida
    E o detalhe traz a comparação com as fontes "Fonte 1" e "Fonte 2"
    E o detalhe tem uma imagem padrão
    E a resposta não revela nenhuma loja

  Cenário: Produto inexistente devolve 404
    Quando eu consulto o detalhe do produto "nao-existe"
    Então a resposta é "404"

  Cenário: Carrinho confere o preço e soma o total
    Quando eu confiro um carrinho com 2 unidades de "coca-cola|original|2000ml"
    Então o subtotal do carrinho é 21.98
    E a resposta não revela nenhuma loja

  Cenário: Pedido com cartão aprovado é confirmado
    Quando eu faço um pedido de 1 unidade de "coca-cola|original|2000ml" pagando com o cartão "4242424242424242"
    Então a resposta é "201"
    E o pedido está "confirmado"

  Cenário: Pedido com cartão recusado não é confirmado
    Quando eu faço um pedido de 1 unidade de "coca-cola|original|2000ml" pagando com o cartão "4000000000000002"
    Então a resposta é "402"
    E o pedido está "recusado"

  Cenário: Pedido com dados faltando é rejeitado
    Quando eu faço um pedido sem endereço
    Então a resposta é "400"

  Cenário: Catálogo tem produtos além de refrigerantes (#65)
    Quando eu consulto a API de produtos com a busca "arroz"
    Então existe pelo menos 10 produto na resposta
    E a resposta não revela nenhuma loja
