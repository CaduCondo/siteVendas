# language: pt
@web
Funcionalidade: Do produto ao pedido confirmado
  Para comprar tudo em um lugar só
  Quero ver o produto, montar o carrinho, pagar e acompanhar a entrega

  Cenário: Abrir o detalhe do produto com informações e comparação
    Dado que eu abro a página inicial
    Quando eu busco por "coca original 2l"
    E eu abro o produto "Refrigerante Coca-Cola Original 2L"
    Então vejo o detalhe do produto "Refrigerante Coca-Cola Original 2L" com o preço "R$ 10,99"
    E vejo a comparação de preços com pelo menos 2 fontes
    E vejo uma imagem do produto
    E a página não menciona nenhuma loja

  Cenário: Link direto para o produto
    Quando eu abro o endereço do produto "coca-cola|original|2000ml"
    Então vejo o detalhe do produto "Refrigerante Coca-Cola Original 2L" com o preço "R$ 10,99"

  Cenário: Alterar quantidade e remover no carrinho
    Dado que eu abro a página inicial
    Quando eu busco por "coca original 2l"
    E eu adiciono "Refrigerante Coca-Cola Original 2L" à lista
    E eu abro o carrinho
    E eu aumento a quantidade do primeiro item
    Então o total do carrinho é "R$ 21,98 + frete"
    Quando eu diminuo a quantidade do primeiro item
    E eu removo o primeiro item
    Então vejo que o carrinho está vazio

  Cenário: Pagamento aprovado até a confirmação
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu preencho meus dados e o endereço
    E eu pago com o cartão "4242 4242 4242 4242"
    Então vejo o pedido confirmado com um número
    E vejo pelo menos 1 entrega com status
    E o carrinho fica vazio

  Cenário: Pagamento recusado mantém o carrinho
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu preencho meus dados e o endereço
    E eu pago com o cartão "4000 0000 0000 0002"
    Então vejo a mensagem de pagamento recusado
    E o carrinho continua com 1 item

  Cenário: Pix fica aguardando pagamento
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu preencho meus dados e o endereço
    E eu pago com Pix
    Então vejo o pedido aguardando pagamento com um código Pix

  Cenário: Dados obrigatórios faltando
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu pago com o cartão "4242 4242 4242 4242"
    Então vejo o erro "Informe o CPF." no campo "cpf"
    E vejo o erro "Inclua um endereço de entrega." no campo "endereco"

  Cenário: Incluir produtos diferentes e continuar comprando (#66)
    Dado que eu abro a página inicial
    Quando eu busco por "coca original 2l"
    E eu adiciono "Refrigerante Coca-Cola Original 2L" à lista
    E eu abro o carrinho
    E eu clico em continuar comprando
    E eu busco por "pepsi"
    E eu adiciono "Refrigerante Pepsi Original 2L" à lista
    E eu abro o carrinho
    Então o carrinho tem 2 linhas

  Cenário: Carrinho mostra foto, valor unitário, valor total e lixeira (#67)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu abro o carrinho
    Então vejo a foto do primeiro item
    E o valor unitário é "R$ 10,99" e o valor total é "R$ 10,99"
    E com 1 unidade o botão de diminuir vira lixeira
    Quando eu aumento a quantidade do primeiro item
    Então o valor unitário é "R$ 10,99" e o valor total é "R$ 21,98"
    E com mais de 1 unidade aparece o botão de diminuir e não a lixeira
    Quando eu diminuo a quantidade do primeiro item
    E eu removo o primeiro item
    Então vejo que o carrinho está vazio

  Cenário: Escolher produtos de categorias diferentes, não só Coca-Cola (#65)
    Dado que eu abro a página inicial
    Quando eu busco por "arroz camil integral"
    E eu adiciono "Arroz Camil Integral 1kg" à lista
    E eu busco por "feijao carioca camil"
    E eu adiciono "Feijão Carioca Camil Tipo 1 1kg" à lista
    E eu abro o carrinho
    Então o carrinho tem 2 linhas
