# language: pt
@mobile
Funcionalidade: Comprar pelo celular
  Para fazer compras de qualquer lugar
  Quero a mesma experiência no celular

  Cenário: Buscar e adicionar um produto na tela do celular
    Dado que eu abro a página inicial
    Quando eu busco por "zero 2l"
    E eu adiciono "Refrigerante Coca-Cola Zero Açúcar 2L" à lista
    Então minha lista tem 1 item
    E a página não rola para os lados

  Cenário: Sugestão rápida funciona com toque
    Dado que eu abro a página inicial
    Quando eu toco na sugestão "Pepsi"
    Então vejo o produto "Refrigerante Pepsi Original 2L" com o preço "R$ 9,59"

  Cenário: Detalhe do produto e checkout cabem na tela do celular
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    Então a página não rola para os lados
