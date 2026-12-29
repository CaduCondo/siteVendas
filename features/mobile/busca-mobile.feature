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

  Cenário: Menu hambúrguer funciona com toque (#80)
    Dado que eu abro a página inicial
    Quando eu abro o menu de seções
    E eu escolho a seção "Mercearia"
    Então vejo o título da seção "Mercearia"

  Cenário: Detalhe do produto e checkout cabem na tela do celular
    Dado que eu tenho "Refrigerante Coca-Cola Original 2L" no carrinho
    Quando eu vou para o pagamento
    Então a página não rola para os lados

  Cenário: A home com banners não ganha rolagem lateral no celular (#97)
    Dado que eu abro a página inicial
    E os banners de promoção carregaram
    Então a página não rola para os lados
