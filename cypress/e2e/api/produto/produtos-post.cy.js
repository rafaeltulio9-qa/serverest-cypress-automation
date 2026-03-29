const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const { postProdutos, deleteProdutos } = require('../../../support/api/produtos.api')
const { buildUsuario, buildProduto } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Produtos - POST', { tags: ['@api','@produtos'] }, () => {
  let usuario
  let token
  let idUsuario
  let idProduto

  before(() => {
    usuario = buildUsuario('true')

    postUsuarios(usuario).then((createUserResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(createUserResponse.body)}`)

      expect(createUserResponse.status).to.eq(201)
      expect(createUserResponse.body).to.have.property('_id')

      idUsuario = createUserResponse.body._id

      postLogin(usuario.email, usuario.password).then((loginResponse) => {
        cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

        expect(loginResponse.status).to.eq(200)
        expect(loginResponse.body).to.have.property('authorization')

        token = loginResponse.body.authorization
      })
    })
  })

  after(() => {
    if (idProduto) {
      deleteProdutos(idProduto, token).then((deleteProductResponse) => {
        cy.log(`Response delete produto: ${JSON.stringify(deleteProductResponse.body)}`)
      })
    }

    if (idUsuario) {
      deleteUsuarios(idUsuario).then((deleteUserResponse) => {
        cy.log(`Response delete usuario: ${JSON.stringify(deleteUserResponse.body)}`)
      })
    }
  })

  // CT01 - Validar cadastro de produto com token válido
  it('deve cadastrar produto com sucesso com token valido', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((response) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body).to.have.property('_id')
      expect(response.body._id).to.not.be.empty

      idProduto = response.body._id
    })
  })

  // CT02 - Validar erro ao cadastrar produto sem token
  it('deve retornar erro ao cadastrar produto sem token', { tags: ['@smoke']}, () => {
    const produto = buildProduto()

    cy.request({
      method: 'POST',
      url: `${Cypress.env('apiUrl')}/produtos`,
      failOnStatusCode: false,
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: produto
    }).then((response) => {
      cy.log(`Response cadastro sem token: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

  // CT03 - Validar erro ao cadastrar produto com nome duplicado
  it('deve retornar erro ao cadastrar produto com nome duplicado', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((firstResponse) => {
      cy.log(`Response primeiro cadastro produto: ${JSON.stringify(firstResponse.body)}`)

      expect(firstResponse.status).to.eq(201)
      expect(firstResponse.body.message).to.eq('Cadastro realizado com sucesso')

      idProduto = firstResponse.body._id

      postProdutos(produto, token).then((secondResponse) => {
        cy.log(`Response cadastro produto duplicado: ${JSON.stringify(secondResponse.body)}`)

        expect(secondResponse.status).to.eq(400)
        expect(secondResponse.body.message).to.eq('Já existe produto com esse nome')
      })
    })
  })

})