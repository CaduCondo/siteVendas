# language: pt
@api
Funcionalidade: API de produtos com o menor preço
  Para que o site sempre mostre o item mais barato
  O sistema compara as lojas e devolve só o melhor preço de cada produto

  @smoke
  Cenário: Listar produtos traz o menor preço
    Quando eu consulto a API de produtos
    Então a resposta é bem-sucedida
    E existe pelo menos 1 produto na resposta

  Cenário: Coca-Cola Original 2L aparece pelo menor preço entre as lojas
    Quando eu consulto a API de produtos com a busca "coca original 2l"
    Então o produto "Refrigerante Coca-Cola Original 2L" custa 10.99
    E esse produto foi comparado em 4 lojas

  @smoke
  Cenário: O cliente nunca vê de qual loja veio o preço
    Quando eu consulto a API de produtos
    Então a resposta não revela nenhuma loja

  Cenário: Busca sem resultado devolve lista vazia
    Quando eu consulto a API de produtos com a busca "xyzinexistente"
    Então a resposta traz 0 produtos

  Cenário: Kits e combos não entram na comparação
    Quando eu consulto a API de produtos com a busca "kit"
    Então a resposta traz 0 produtos

  Cenário: Preço por litro para comparar tamanhos diferentes
    Quando eu consulto a API de produtos com a busca "coca original"
    Então o produto "Refrigerante Coca-Cola Original 2L" custa 5.5 por litro
    E o produto "Refrigerante Coca-Cola Original 2,5L" custa 4.36 por litro

  Cenário: Ordenar pelo menor preço por litro
    Quando eu consulto a API de produtos com a busca "coca" ordenada por "preco-medida"
    Então a resposta está ordenada do menor para o maior preço por litro

  Cenário: Quando só o pack é mais barato, a API avisa o tamanho do pack
    Dado que a loja "tenda" vende "Refrigerante Coca-Cola Original 2L" a 12.49 e a loja "paodeacucar" vende "Coca-Cola Original PET 2L - Pack com 6" a 60
    Quando eu comparo as ofertas
    Então o produto "Refrigerante Coca-Cola Original 2L" custa 10 por unidade e exige comprar 6

  # Regressões da bateria exploratória (issues #37 a #44)
  Cenário: Pepsi Black e Pepsi Cola não são misturadas (#37)
    Quando eu consulto a API de produtos com a busca "pepsi 2,5"
    Então a resposta traz 2 produtos
    E o produto "Refrigerante Pepsi Original 2,5L" custa 6.99
    E o produto "Refrigerante Pepsi Zero Açúcar 2,5L" custa 6.49

  Cenário: Produto com característica desconhecida fica fora da comparação (#38)
    Quando eu consulto a API de produtos com a busca "triple"
    Então a resposta traz 0 produtos

  Cenário: Ordem inválida não quebra a API (#42)
    Quando eu consulto a API de produtos com a busca "coca" ordenada por "__proto__"
    Então a resposta é bem-sucedida
    E existe pelo menos 1 produto na resposta

  Cenário: Busca por "2 litros" acha os produtos de 2L (#43)
    Quando eu consulto a API de produtos com a busca "coca original 2 litros"
    Então o produto "Refrigerante Coca-Cola Original 2L" custa 10.99

  Cenário: Preço zero vindo de um erro de coleta nunca vence (#41)
    Dado que a loja "tenda" vende "Refrigerante Coca-Cola Original 2L" a 12.49 e a loja "giga" vende "Refrigerante Original Coca-Cola 2l" a 0
    Quando eu comparo as ofertas
    Então a comparação mostra "Refrigerante Coca-Cola Original 2L" por 12.49 em 1 loja

  Cenário: Pack de 12 latas compete pelo preço de cada lata (#40)
    Dado que a loja "tenda" vende "Refrigerante Coca-Cola Original Lata 350ml" a 4.29 e a loja "giga" vende "Coca-Cola Original Lata 350ml 12 latas" a 42
    Quando eu comparo as ofertas
    Então o produto "Refrigerante Coca-Cola Original 350ml" custa 3.5 por unidade e exige comprar 12
