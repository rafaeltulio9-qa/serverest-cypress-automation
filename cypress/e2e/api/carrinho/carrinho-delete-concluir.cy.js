const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const { postProdutos, deleteProdutos } = require('../../../support/api/produtos.api')
const { postCarrinhos, deleteConcluirCompra } = require('../../../support/api/carrinho.api')
const { buildUsuario, buildProduto, buildCarrinho } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Carrinho - DELETE - Concluir Compra', { tags: ['@api','@carrinho'] }, () => {

  // CT01 - Validar conclusão de compra com sucesso
  it('deve concluir compra com sucesso', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario('true')
    const produto = buildProduto()

    let token
    let idUsuario
    let idProduto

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

      const carrinho = buildCarrinho(idProduto, 1)

      return postCarrinhos(carrinho, token)
    }).then((carrinhoResponse) => {
      cy.log(`Response cadastro carrinho: ${JSON.stringify(carrinhoResponse.body)}`)

      expect(carrinhoResponse.status).to.eq(201)
      expect(carrinhoResponse.body.message).to.eq('Cadastro realizado com sucesso')

      return deleteConcluirCompra(token)
    }).then((response) => {
      cy.log(`Response concluir compra: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body.message).to.eq('Registro excluído com sucesso')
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

  // CT02 - Validar retorno ao concluir compra sem carrinho
  it('deve retornar mensagem ao concluir compra sem carrinho', { tags: ['@smoke'] }, () => {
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

      return deleteConcluirCompra(token)
    }).then((response) => {
      cy.log(`Response concluir compra sem carrinho: ${JSON.stringify(response.body)}`)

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

  // CT03 - Validar erro ao concluir compra sem token
  it('deve retornar erro ao concluir compra sem token', { tags: ['@smoke'] }, () => {
    cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/carrinhos/concluir-compra`,
      failOnStatusCode: false,
      headers: {
        accept: 'application/json'
      }
    }).then((response) => {
      cy.log(`Response concluir compra sem token: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

})