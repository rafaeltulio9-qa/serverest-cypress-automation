const { postUsuarios, deleteUsuarios } = require('../../support/api/usuarios.api')
const { postLogin } = require('../../support/api/login.api')
const { postProdutos, deleteProdutos } = require('../../support/api/produtos.api')
const { postCarrinhos, deleteCancelarCompra } = require('../../support/api/carrinho.api')
const { buildUsuario, buildProduto, buildCarrinho } = require('../../utils/dataFactory')

const messages = require('../../fixtures/data/integracao-api.json')

describe('API - Fluxo Integrado para validar funcionalidade das APIS serverest', { tags: ['@integracao'] }, () => {

  // CT01 - Cadastrar usuário e realizar login com sucesso
  it('E2E - Cadastrar usuario e logar com sucesso', { tags: ['@e2e'] }, () => {
    const usuario = buildUsuario('true')

    let idUsuario

    postUsuarios(usuario).then((createUserResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(createUserResponse.body)}`)

      expect(createUserResponse.status).to.eq(201)
      expect(createUserResponse.body.message).to.eq(messages.usuario.created)
      expect(createUserResponse.body).to.have.property('_id')

      idUsuario = createUserResponse.body._id

      return postLogin(usuario.email, usuario.password)
    }).then((loginResponse) => {
      cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

      expect(loginResponse.status).to.eq(200)
      expect(loginResponse.body.message).to.eq(messages.login.success)
      expect(loginResponse.body).to.have.property('authorization')
      expect(loginResponse.body.authorization).to.contain(messages.login.tokenType)
    }).then(() => {
      if (idUsuario) {
        return deleteUsuarios(idUsuario)
      }
    })
  })

  // CT02 - Cadastrar produto com usuário novo e logado
  it('E2E - Cadastrar produto com usuario novo e logado', { tags: ['@e2e'] }, () => {
    const usuario = buildUsuario('true')
    const produto = buildProduto()

    let idUsuario
    let token
    let idProduto

    postUsuarios(usuario).then((createUserResponse) => {
      expect(createUserResponse.status).to.eq(201)
      idUsuario = createUserResponse.body._id

      return postLogin(usuario.email, usuario.password)
    }).then((loginResponse) => {
      expect(loginResponse.status).to.eq(200)
      token = loginResponse.body.authorization

      return postProdutos(produto, token)
    }).then((createProductResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(createProductResponse.body)}`)

      expect(createProductResponse.status).to.eq(201)
      expect(createProductResponse.body.message).to.eq(messages.produto.created)
      expect(createProductResponse.body).to.have.property('_id')

      idProduto = createProductResponse.body._id
    }).then(() => {
      if (idProduto) {
        return deleteProdutos(idProduto, token)
      }
    }).then(() => {
      if (idUsuario) {
        return deleteUsuarios(idUsuario)
      }
    })
  })

  // CT03 - Adicionar produto no carrinho com usuário logado
  it('E2E - Adicionar produto no carrinho com usuario logado', { tags: ['@e2e'] }, () => {
    const usuario = buildUsuario('true')
    const produto = buildProduto()

    let idUsuario
    let token
    let idProduto

    postUsuarios(usuario).then((createUserResponse) => {
      expect(createUserResponse.status).to.eq(201)
      idUsuario = createUserResponse.body._id

      return postLogin(usuario.email, usuario.password)
    }).then((loginResponse) => {
      expect(loginResponse.status).to.eq(200)
      token = loginResponse.body.authorization

      return postProdutos(produto, token)
    }).then((createProductResponse) => {
      expect(createProductResponse.status).to.eq(201)
      idProduto = createProductResponse.body._id

      const carrinho = buildCarrinho(idProduto, 1)

      cy.log(`Payload enviado no POST /carrinhos: ${JSON.stringify(carrinho)}`)

      return postCarrinhos(carrinho, token)
    }).then((createCartResponse) => {
      cy.log(`Response cadastro carrinho: ${JSON.stringify(createCartResponse.body)}`)

      expect(createCartResponse.status).to.eq(201)
      expect(createCartResponse.body.message).to.eq(messages.carrinho.created)
      expect(createCartResponse.body).to.have.property('_id')
    }).then(() => {
      return deleteCancelarCompra(token).then((response) => {
        cy.log(`Response cancelar compra: ${JSON.stringify(response.body)}`)
        expect(response.body.message).to.eq(messages.carrinho.cancel)
      })
    }).then(() => {
      if (idProduto) {
        return deleteProdutos(idProduto, token)
      }
    }).then(() => {
      if (idUsuario) {
        return deleteUsuarios(idUsuario)
      }
    })
  })

})