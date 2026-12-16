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
