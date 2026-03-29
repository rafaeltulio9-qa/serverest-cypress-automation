const { getProdutos, getProdutosPorId } = require('../../../support/api/produtos.api')

describe('API - Validar funcionalidade de Produtos - GET', { tags: ['@api','@produtos'] }, () => {

  // CT01 - Validar listagem de produtos sem parâmetros
  it('deve listar produtos com sucesso sem parametros', { tags: ['@smoke'] }, () => {
    getProdutos().then((response) => {
      cy.log(`Response completo produtos: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('produtos')
      expect(response.body.produtos).to.be.an('array')

      cy.log(`Quantidade de produtos: ${response.body.quantidade}`)

      response.body.produtos.forEach((produto, index) => {
        cy.log(`Produto ${index + 1}: ${produto.nome} | Preço: ${produto.preco}`)
      })
    })
  })

  // CT02 - Validar filtro de produto por nome
  it('deve retornar produto ao filtrar por nome', { tags: ['@smoke'] }, () => {
    const nomeProduto = 'Logitech MX Vertical'

    getProdutos({ nome: nomeProduto }).then((response) => {
      cy.log(`Response GET por nome: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body.produtos).to.be.an('array')

      const produto = response.body.produtos.find(p => p.nome === nomeProduto)

      expect(produto).to.not.be.undefined
      expect(produto.nome).to.eq(nomeProduto)
    })
  })

  // CT03 - Validar GET produto por ID existente
  it('deve retornar produto ao consultar por id valido', { tags: ['@smoke'] }, () => {
    const idProduto = 'BeeJh5lz3k6kSIzA'

    getProdutosPorId(idProduto).then((response) => {
      cy.log(`Response GET por ID: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body._id).to.eq(idProduto)

      expect(response.body).to.have.property('nome')
      expect(response.body).to.have.property('preco')
      expect(response.body).to.have.property('descricao')
      expect(response.body).to.have.property('quantidade')

      expect(response.body.nome).to.eq('Logitech MX Vertical')
      expect(response.body.preco).to.eq(470)
      expect(response.body.descricao).to.eq('Mouse')
    })
  })

  // CT04 - Validar erro ao consultar produto inexistente
  it('deve retornar erro ao consultar produto inexistente', { tags: ['@smoke'] }, () => {
    const idInvalido = 'K6leHdftCeOJj8Ba'

    getProdutosPorId(idInvalido).then((response) => {
      cy.log(`Status response: ${response.status}`)
      cy.log(`Body response: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.not.be.null
      expect(response.body).to.have.property('message')
      expect(response.body.message).to.eq('Produto não encontrado')
    })
  })
})