const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const { postProdutos, deleteProdutos } = require('../../../support/api/produtos.api')
const { buildUsuario, buildProduto } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Produtos - DELETE', { tags: ['@api','@produtos'] }, () => {

  let usuario
  let token
  let idUsuario
  let idProduto

  before(() => {
    usuario = buildUsuario('true')

    postUsuarios(usuario).then((createUserResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(createUserResponse.body)}`)

      expect(createUserResponse.status).to.eq(201)
      idUsuario = createUserResponse.body._id

      postLogin(usuario.email, usuario.password).then((loginResponse) => {
        cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

        expect(loginResponse.status).to.eq(200)
        token = loginResponse.body.authorization
      })
    })
  })

  after(() => {
    if (idUsuario) {
      deleteUsuarios(idUsuario).then((response) => {
        cy.log(`Response delete usuario: ${JSON.stringify(response.body)}`)
      })
    }
  })

  // CT01 - Validar exclusão de produto com sucesso
  it('deve excluir produto com sucesso', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((createResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(createResponse.body)}`)

      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      idProduto = createResponse.body._id

      deleteProdutos(idProduto, token).then((deleteResponse) => {
        cy.log(`Response delete produto: ${JSON.stringify(deleteResponse.body)}`)

        expect(deleteResponse.status).to.eq(200)
        expect(deleteResponse.body.message).to.eq('Registro excluído com sucesso')
      })
    })
  })

  // CT02 - Validar erro ao excluir produto sem token
  it('deve retornar erro ao excluir produto sem token', { tags: ['@smoke'] }, () => {
    const idFake = 'K6leHdftCeOJj8Ba'

    cy.request({
      method: 'DELETE',
      url: `${Cypress.env('apiUrl')}/produtos/${idFake}`,
      failOnStatusCode: false,
      headers: {
        accept: 'application/json'
        // sem Authorization
      }
    }).then((response) => {
      cy.log(`Response delete sem token: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

})