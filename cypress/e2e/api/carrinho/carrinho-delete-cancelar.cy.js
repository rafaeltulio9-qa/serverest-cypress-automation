const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const { postProdutos, getProdutosPorId, deleteProdutos } = require('../../../support/api/produtos.api')
const { postCarrinhos, deleteCancelarCompra } = require('../../../support/api/carrinho.api')
const { buildUsuario, buildProduto, buildCarrinho } = require('../../../utils/dataFactory')

describe('API - Validar funcionamento de Carrinhos - DELETE - Cancelar Compra', { tags: ['@api','carrinho'] }, () => {

  // CT01 - Validar cancelamento de compra com reabastecimento do estoque
  it('deve cancelar compra com sucesso e reabastecer o estoque do produto', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario('true')
    const produto = buildProduto()

    let token
    let idUsuario
    let idProduto
    let idCarrinho
    let quantidadeInicial
    const quantidadeNoCarrinho = 2

    postUsuarios(usuario).then((userResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(userResponse.body)}`)

      expect(userResponse.status).to.eq(201)
      expect(userResponse.body).to.have.property('_id')
      idUsuario = userResponse.body._id

      return postLogin(usuario.email, usuario.password)
    }).then((loginResponse) => {
      cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

      expect(loginResponse.status).to.eq(200)
      expect(loginResponse.body).to.have.property('authorization')
      token = loginResponse.body.authorization

      return postProdutos(produto, token)
    }).then((produtoResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(produtoResponse.body)}`)

      expect(produtoResponse.status).to.eq(201)
      expect(produtoResponse.body).to.have.property('_id')
      idProduto = produtoResponse.body._id

      return getProdutosPorId(idProduto)
    }).then((getProdutoAntesResponse) => {
      cy.log(`Response GET produto antes do carrinho: ${JSON.stringify(getProdutoAntesResponse.body)}`)

      expect(getProdutoAntesResponse.status).to.eq(200)
      quantidadeInicial = getProdutoAntesResponse.body.quantidade

      const carrinho = buildCarrinho(idProduto, quantidadeNoCarrinho)

      // imprimir exatamente o payload enviado no POST do carrinho
      cy.log(`Payload enviado no POST /carrinhos: ${JSON.stringify(carrinho)}`)

      return postCarrinhos(carrinho, token)
    }).then((carrinhoResponse) => {
      cy.log(`Response cadastro carrinho: ${JSON.stringify(carrinhoResponse.body)}`)

      expect(carrinhoResponse.status).to.eq(201)
      expect(carrinhoResponse.body.message).to.eq('Cadastro realizado com sucesso')
      expect(carrinhoResponse.body).to.have.property('_id')

      idCarrinho = carrinhoResponse.body._id

      cy.log(`ID do carrinho criado: ${idCarrinho}`)

      return deleteCancelarCompra(token)
    }).then((cancelResponse) => {
      cy.log(`Response cancelar compra: ${JSON.stringify(cancelResponse.body)}`)

      expect(cancelResponse.status).to.eq(200)
      expect(cancelResponse.body.message).to.eq('Registro excluído com sucesso. Estoque dos produtos reabastecido')

      return getProdutosPorId(idProduto)
    }).then((getProdutoDepoisResponse) => {
      cy.log(`Response GET produto após cancelar compra: ${JSON.stringify(getProdutoDepoisResponse.body)}`)

      expect(getProdutoDepoisResponse.status).to.eq(200)
      expect(getProdutoDepoisResponse.body._id).to.eq(idProduto)

      // valida que o estoque voltou ao valor original
      expect(getProdutoDepoisResponse.body.quantidade).to.eq(quantidadeInicial)
    }).then(() => {
      if (idProduto) {
        return deleteProdutos(idProduto, token).then((response) => {
          cy.log(`Response delete produto: ${JSON.stringify(response.body)}`)
        })
      }
    }).then(() => {
      if (idUsuario) {
        return deleteUsuarios(idUsuario).then((response) => {
          cy.log(`Response delete usuario: ${JSON.stringify(response.body)}`)
        })
      }
    })
  })

  // CT02 - Validar retorno ao cancelar compra sem carrinho
  it('deve retornar mensagem ao cancelar compra sem carrinho', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario('true')

    let token
    let idUsuario

    postUsuarios(usuario).then((userResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(userResponse.body)}`)

      expect(userResponse.status).to.eq(201)
      expect(userResponse.body).to.have.property('_id')
      idUsuario = userResponse.body._id

      return postLogin(usuario.email, usuario.password)
    }).then((loginResponse) => {
      cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

      expect(loginResponse.status).to.eq(200)
      expect(loginResponse.body).to.have.property('authorization')
      token = loginResponse.body.authorization

      return deleteCancelarCompra(token)
    }).then((response) => {
      cy.log(`Response cancelar compra sem carrinho: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body.message).to.eq('Não foi encontrado carrinho para esse usuário')
    }).then(() => {
      if (idUsuario) {
        return deleteUsuarios(idUsuario).then((response) => {
          cy.log(`Response delete usuario: ${JSON.stringify(response.body)}`)
        })
      }
    })
  })

  // CT03 - Validar erro ao cancelar compra sem token
  it('deve retornar erro ao cancelar compra sem token', { tags: ['@smoke'] }, () => {
    cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/carrinhos/cancelar-compra`,
      failOnStatusCode: false,
      headers: {
        accept: 'application/json'
      }
    }).then((response) => {
      cy.log(`Response cancelar compra sem token: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

})