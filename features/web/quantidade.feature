# language: pt
@web
Funcionalidade: Quantidade digitável com − e +
  Para comprar muitas unidades sem clicar várias vezes

  Cenário: Na tela do produto a quantidade começa em 1 e muda com + e − (#78)
    Dado que eu abro a página inicial
    Quando eu busco por "coca original 2l"
    E eu abro o produto "Refrigerante Coca-Cola Original 2L"
    Então o campo de quantidade mostra "1"
    Quando eu clico em mais na quantidade
    E eu clico em mais na quantidade
    Então o campo de quantidade mostra "3"
    Quando eu clico em menos na quantidade
    Então o campo de quantidade mostra "2"

  Cenário: Digitar a quantidade na tela do produto leva essa quantidade ao carrinho (#78)
    Dado que eu abro a página inicial
    Quando eu busco por "coca original 2l"
    E eu abro o produto "Refrigerante Coca-Cola Original 2L"
    E eu digito "12" na quantidade
    E eu clico em adicionar ao carrinho no detalhe
    Então o valor total do primeiro item é "R$ 131,88"

  Cenário: No carrinho lateral a quantidade também é digitável e tem + (#78)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu clico em mais na quantidade
    Então a lista lateral mostra a quantidade "2"
    Quando eu digito "10" na quantidade
    Então a lista lateral mostra a quantidade "10"
    E o total da lista é de "R$ 109,90" na lateral

  Cenário: No carrinho lateral, com 1 unidade o − vira lixeira (#78)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Então com 1 unidade o botão de diminuir vira lixeira
    Quando eu clico na lixeira do primeiro item
    Então minha lista tem 0 item

  Cenário: Na tela do carrinho dá para digitar e a lixeira só aparece com 1 unidade (#78)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu abro o carrinho
    Então com 1 unidade o botão de diminuir vira lixeira
    Quando eu digito "10" na quantidade
    Então o valor total do primeiro item é "R$ 109,90"
    E com mais de 1 unidade aparece o botão de diminuir e não a lixeira
