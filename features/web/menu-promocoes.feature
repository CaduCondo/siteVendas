# language: pt
@web
Funcionalidade: Menu de seções do mercado e promoções na home
  Para achar rápido o que procuro e ver as melhores ofertas

  Cenário: Sem botões de sugestão abaixo da busca (#80)
    Dado que eu abro a página inicial
    Então não há botões de sugestão abaixo da busca

  Cenário: Menu hambúrguer mostra as seções do mercado (#80)
    Dado que eu abro a página inicial
    Quando eu abro o menu de seções
    Então o menu mostra as seções "Padaria", "Mercearia" e "Bebidas"

  Cenário: Escolher a seção Mercearia mostra arroz, feijão e afins (#80)
    Dado que eu abro a página inicial
    Quando eu abro o menu de seções
    E eu escolho a seção "Mercearia"
    Então vejo o título da seção "Mercearia"
    E nenhum produto da lista é um refrigerante

  Cenário: Seção ainda sem produtos avisa que vem em breve (#80)
    Dado que eu abro a página inicial
    Quando eu abro o menu de seções
    E eu escolho a seção "Padaria"
    Então vejo a mensagem "Ainda não temos produtos nesta seção. Em breve!"

  Cenário: A home mostra banners de promoção e eles abrem o produto (#81)
    Dado que eu abro a página inicial
    Então vejo banners de promoção com desconto
    E a página não menciona nenhuma loja
    Quando eu clico no primeiro banner de promoção
    Então vejo a comparação de preços com pelo menos 2 fontes

  Cenário: Ao buscar, os banners saem da frente (#81)
    Dado que eu abro a página inicial
    Quando eu busco por "arroz"
    Então os banners de promoção não aparecem

  Cenário: A home tem duas faixas de banners e a lista inicial é curta (#85)
    Dado que eu abro a página inicial
    Então vejo a faixa de banners "reais" e a faixa "pct"
    E a lista da home mostra no máximo 8 produtos
    Quando eu clico em "Ver todos os produtos"
    Então a lista mostra mais de 8 produtos

  Cenário: A home com banners não ganha rolagem lateral no computador (#97)
    Dado que eu abro a página inicial
    E os banners de promoção carregaram
    Então a página não rola para os lados
    E os banners rolam só dentro da faixa
