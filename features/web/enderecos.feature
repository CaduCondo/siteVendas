# language: pt
@web
Funcionalidade: Endereços de entrega com nome, escolha do padrão e edição
  Para escolher e manter meus endereços de forma simples

  Contexto:
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento

  Cenário: Todo endereço precisa de um nome (#77)
    Quando eu abro o cadastro de endereços
    E eu tento salvar um endereço do CEP "05396220" com número "10" sem nome
    Então vejo o erro "Dê um nome ao endereço." no campo "nomeEndereco"
    E a lista de endereços tem 0 endereços

  Cenário: Clicar na linha do endereço o torna o padrão e troca a cor (#77)
    Quando eu abro o cadastro de endereços
    E eu incluo o endereço "Casa" do CEP "05396220" com número "10"
    E eu incluo o endereço "Trabalho" do CEP "01310100" com número "1000"
    Então o endereço "Casa" é o padrão
    E o endereço "Trabalho" não é o padrão
    Quando eu clico no endereço "Trabalho"
    Então o endereço "Trabalho" é o padrão
    E o endereço "Casa" não é o padrão
    E a cor do endereço "Trabalho" é diferente da cor do endereço "Casa"
    Quando eu fecho o cadastro de endereços
    Então o endereço padrão mostra "Trabalho"

  Cenário: Editar um endereço (#77)
    Quando eu abro o cadastro de endereços
    E eu incluo o endereço "Casa" do CEP "05396220" com número "10"
    E eu clico em editar no endereço "Casa"
    E eu troco o nome do endereço para "Casa da praia" e salvo
    Então a lista de endereços mostra "Casa da praia"
    E a lista de endereços tem 1 endereços

  Cenário: Excluir um endereço (#77)
    Quando eu abro o cadastro de endereços
    E eu incluo o endereço "Casa" do CEP "05396220" com número "10"
    E eu excluo o endereço "Casa"
    Então a lista de endereços tem 0 endereços

  Cenário: A tela não fica com duas barras de rolagem (#77)
    Quando eu abro o cadastro de endereços
    Então só o cadastro de endereços rola, a página de trás fica parada
    Quando eu fecho o cadastro de endereços
    Então a página volta a rolar normalmente
