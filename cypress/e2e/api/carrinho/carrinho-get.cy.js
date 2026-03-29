const { getCarrinhos } = require('../../../support/api/carrinho.api')

describe('API - Validar funcionalidade de Carrinho - GET', { tags: ['@api','@carrinho'] }, () => {
  let carrinhoRecuperado

  before(() => {
    getCarrinhos().then((response) => {
      cy.log(`Response completo carrinhos: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array').and.not.be.empty

      carrinhoRecuperado = response.body.carrinhos[0]

      cy.log(`Carrinho recuperado no before: ${JSON.stringify(carrinhoRecuperado)}`)

      expect(carrinhoRecuperado).to.have.property('_id')
      expect(carrinhoRecuperado).to.have.property('precoTotal')
      expect(carrinhoRecuperado).to.have.property('quantidadeTotal')
    })
  })

  // CT01 - Validar listagem de carrinhos sem parâmetros
  it('deve listar carrinhos com sucesso sem parametros', { tags: ['@smoke'] }, () => {
    getCarrinhos().then((response) => {
      cy.log(`Response GET sem parametros: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array').and.not.be.empty
    })
  })

  // CT02 - Validar filtro de carrinho por id
  it('deve listar carrinho ao filtrar por id', { tags: ['@e2e'] }, () => {
    getCarrinhos({ _id: carrinhoRecuperado._id }).then((response) => {
      cy.log(`Response GET carrinho por id: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array')

      const carrinhoPorId = response.body.carrinhos.find(
        (item) => item._id === carrinhoRecuperado._id
      )

      expect(carrinhoPorId).to.not.be.undefined
      expect(carrinhoPorId._id).to.eq(carrinhoRecuperado._id)
      expect(carrinhoPorId.precoTotal).to.eq(carrinhoRecuperado.precoTotal)
      expect(carrinhoPorId.quantidadeTotal).to.eq(carrinhoRecuperado.quantidadeTotal)
    })
  })

  // CT03 - Validar filtro de carrinho por precoTotal
  it('deve listar carrinho ao filtrar por precoTotal', { tags: ['@e2e'] }, () => {
    getCarrinhos({ precoTotal: carrinhoRecuperado.precoTotal }).then((response) => {
      cy.log(`Response GET carrinho por precoTotal: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array')

      const carrinhoPorPreco = response.body.carrinhos.find(
        (item) => item._id === carrinhoRecuperado._id
      )

      expect(carrinhoPorPreco).to.not.be.undefined
      expect(carrinhoPorPreco.precoTotal).to.eq(carrinhoRecuperado.precoTotal)
    })
  })

  // CT04 - Validar filtro de carrinho por quantidadeTotal
  it('deve listar carrinho ao filtrar por quantidadeTotal', { tags: ['@smoke'] }, () => {
    getCarrinhos({ quantidadeTotal: carrinhoRecuperado.quantidadeTotal }).then((response) => {
      cy.log(`Response GET carrinho por quantidadeTotal: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('carrinhos')
      expect(response.body.carrinhos).to.be.an('array')

      const carrinhoPorQuantidade = response.body.carrinhos.find(
        (item) => item._id === carrinhoRecuperado._id
      )

      expect(carrinhoPorQuantidade).to.not.be.undefined
      expect(carrinhoPorQuantidade.quantidadeTotal).to.eq(carrinhoRecuperado.quantidadeTotal)
    })
  })

})