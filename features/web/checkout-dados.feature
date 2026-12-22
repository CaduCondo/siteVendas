# language: pt
@web
Funcionalidade: Cadastro do cliente, endereços de entrega e pagamento validados
  Para que o pedido só saia com dados corretos
  Quero avisos claros, em vermelho abaixo de cada campo

  Contexto:
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento

  Cenário: CPF inválido é recusado (#68)
    Quando eu digito "111.111.111-11" no campo "cpf"
    Então vejo o erro "CPF inválido." no campo "cpf"

  Cenário: CPF válido ganha a máscara (#68)
    Quando eu digito "52998224725" no campo "cpf"
    Então o campo "cpf" mostra "529.982.247-25"

  Cenário: E-mail sem @ é recusado (#68)
    Quando eu digito "anaexemplo.com" no campo "email"
    Então vejo o erro "E-mail inválido: precisa ter @ e um domínio (ex.: nome@site.com)." no campo "email"

  Cenário: Celular mostra o formato esperado e aplica a máscara (#68)
    Então o campo "celular" tem o placeholder "55 (XX) XXXXX-XXXX"
    Quando eu digito aos poucos "11987654321" no campo "celular"
    Então o campo "celular" mostra "55 (11) 98765-4321"

  Cenário: Celular incompleto é recusado (#68)
    Quando eu digito "11 9876" no campo "celular"
    Então vejo o erro "Celular inválido. Use o formato 55 (XX) XXXXX-XXXX." no campo "celular"

  Cenário: CEP preenche o restante do endereço (#69)
    Quando eu abro o cadastro de endereços
    E eu digito aos poucos "05396220" no campo "cep"
    Então o campo "cep" mostra "05396-220"
    E o campo "rua" mostra "Rua Teste da Silva"
    E o campo "bairro" mostra "Jardim Teste"
    E o campo "cidade" mostra "São Paulo"
    E o campo "uf" mostra "SP"
    E o campo "pais" mostra "Brasil"

  Cenário: CEP não aceita mais números do que 5, hífen e 3 (#69)
    Quando eu abro o cadastro de endereços
    E eu digito aos poucos "0539622099" no campo "cep"
    Então o campo "cep" mostra "05396-220"

  Cenário: CEP incompleto mostra o erro em vermelho (#69)
    Quando eu abro o cadastro de endereços
    E eu digito "05396" no campo "cep"
    Então vejo o erro "CEP inválido: são 5 números, hífen e mais 3 números (ex.: 05396-220)." no campo "cep"

  Cenário: Incluir vários endereços e escolher o padrão (#69)
    Quando eu abro o cadastro de endereços
    E eu incluo o endereço do CEP "05396220" com número "10"
    E eu incluo o endereço do CEP "01310100" com número "1000"
    Então a lista de endereços tem 2 endereços
    Quando eu marco o endereço 2 como padrão
    E eu fecho o cadastro de endereços
    Então o endereço padrão mostra "Avenida Paulista, 1000"

  Cenário: O primeiro endereço incluído já vira o padrão (#69)
    Quando eu abro o cadastro de endereços
    E eu incluo o endereço do CEP "05396220" com número "10"
    E eu fecho o cadastro de endereços
    Então o endereço padrão mostra "Rua Teste da Silva, 10"

  Cenário: Pix esconde os campos do cartão e cartão mostra de volta (#70)
    Então os campos do cartão aparecem
    Quando eu escolho pagar com Pix
    Então os campos do cartão não aparecem
    Quando eu escolho pagar com cartão
    Então os campos do cartão aparecem

  Cenário: Número do cartão só aceita números e 16 dígitos (#70)
    Quando eu digito "4242 4242" no campo "numero"
    Então vejo o erro "Número do cartão inválido: são 16 números." no campo "numero"

  Cenário: Cartão vencido é recusado (#70)
    Então o campo "validade" tem o placeholder "MM/AA"
    Quando eu digito "0120" no campo "validade"
    Então o campo "validade" mostra "01/20"
    E vejo o erro "Cartão vencido." no campo "validade"

  Cenário: Mês inválido na validade (#70)
    Quando eu digito "1330" no campo "validade"
    Então vejo o erro "Mês inválido: use de 01 a 12." no campo "validade"

  Cenário: CVV tem 3 números (#70)
    Quando eu digito "12" no campo "cvv"
    Então vejo o erro "CVV inválido: são 3 números." no campo "cvv"
