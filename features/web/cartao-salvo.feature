# language: pt
@web
Funcionalidade: Guardar o cartão para as próximas compras
  Para não digitar o cartão toda vez

  Cenário: Guardar o cartão e usá-lo na próxima compra sem mexer nos dados do cliente (#79)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu preencho meus dados e o endereço
    E eu pago com o cartão "4242 4242 4242 4242" e peço para guardar os dados
    Então vejo o pedido confirmado com um número
    Quando eu faço outra compra com "Refrigerante Coca-Cola Original 2L"
    Então vejo 1 cartão salvo para escolher
    Quando eu escolho o cartão salvo 1
    Então o campo "numero" mostra "4242 4242 4242 4242"
    E o campo "titular" mostra "ANA TESTE"
    E o campo "validade" mostra "12/30"
    E o campo "cvv" está vazio
    E o campo "celular" mostra "55 (11) 98765-4321"

  Cenário: Sem pedir para guardar, o cartão não fica salvo (#79)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    E eu preencho meus dados e o endereço
    E eu pago com o cartão "4242 4242 4242 4242"
    Então vejo o pedido confirmado com um número
    Quando eu faço outra compra com "Refrigerante Coca-Cola Original 2L"
    Então os campos do cartão não são oferecidos para guardar

  Cenário: Com 2 cartões salvos, escolher um da lista preenche os campos (#79)
    Dado que eu tenho os cartões salvos "4242 4242 4242 4242" e "5555 5555 5555 4444"
    E que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    Então vejo 2 cartão salvo para escolher
    Quando eu escolho o cartão salvo 2
    Então o campo "numero" mostra "5555 5555 5555 4444"
    E o campo "titular" mostra "BIA TESTE"

  Cenário: Os campos do cartão não se misturam com o celular do cliente (#79)
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    Então os campos do cartão usam o preenchimento de cartão do navegador
