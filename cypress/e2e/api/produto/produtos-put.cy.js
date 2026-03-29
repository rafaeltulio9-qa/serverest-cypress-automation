const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const {
  getProdutos,
  postProdutos,
  putProdutos,
  getProdutosPorId,
  deleteProdutos
} = require('../../../support/api/produtos.api')
const { buildUsuario, buildProduto } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Produtos - PUT', { tags: ['@api','@produtos'] }, () => {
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

  // CT01 - Validar atualização de produto com sucesso
  it('deve refletir os dados atualizados ao consultar o produto', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((createResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(createResponse.body)}`)

      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      idProduto = createResponse.body._id

      const produtoAtualizado = {
        nome: `Produto QA ${Date.now()}`,
        preco: 600,
        descricao: 'Produto atualizado para validacao',
        quantidade: 500
      }

      putProdutos(idProduto, produtoAtualizado, token).then((updateResponse) => {
        cy.log(`Response update produto: ${JSON.stringify(updateResponse.body)}`)

        expect(updateResponse.status).to.eq(200)
        expect(updateResponse.body.message).to.eq('Registro alterado com sucesso')

        getProdutosPorId(idProduto).then((getResponse) => {
          cy.log(`Response GET apos update: ${JSON.stringify(getResponse.body)}`)

          expect(getResponse.status).to.eq(200)
          expect(getResponse.body._id).to.eq(idProduto)
          expect(getResponse.body.nome).to.eq(produtoAtualizado.nome)
          expect(getResponse.body.preco).to.eq(produtoAtualizado.preco)
          expect(getResponse.body.descricao).to.eq(produtoAtualizado.descricao)
          expect(getResponse.body.quantidade).to.eq(produtoAtualizado.quantidade)
        })
      })
    })
  })

  // CT02 - Validar erro ao atualizar produto sem token
  it('deve retornar erro ao atualizar produto sem token', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((createResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(createResponse.body)}`)

      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      idProduto = createResponse.body._id

      const produtoAtualizado = {
        nome: `Produto Sem Token ${Date.now()}`,
        preco: 700,
        descricao: 'Tentativa sem token',
        quantidade: 100
      }

      cy.request({
        method: 'PUT',
        url: `${Cypress.env('apiUrl')}/produtos/${idProduto}`,
        failOnStatusCode: false,
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: produtoAtualizado
      }).then((response) => {
        cy.log(`Response update sem token: ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(401)
        expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
      })
    })
  })

  // CT03 - Validar erro ao atualizar produto com nome duplicado
  it('deve retornar erro ao atualizar produto com nome duplicado', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((createResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(createResponse.body)}`)

      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      idProduto = createResponse.body._id

      getProdutos().then((getResponse) => {
        cy.log(`Response GET produtos: ${JSON.stringify(getResponse.body)}`)

        expect(getResponse.status).to.eq(200)
        expect(getResponse.body).to.have.property('produtos')
        expect(getResponse.body.produtos).to.be.an('array').and.not.be.empty

        const produtoExistente = getResponse.body.produtos.find(
          (item) => item._id !== idProduto && item.nome
        )

        expect(produtoExistente).to.not.be.undefined

        const produtoAtualizado = {
          nome: produtoExistente.nome,
          preco: produto.preco,
          descricao: produto.descricao,
          quantidade: produto.quantidade
        }

        putProdutos(idProduto, produtoAtualizado, token).then((response) => {
          cy.log(`Response update com nome duplicado: ${JSON.stringify(response.body)}`)

          expect(response.status).to.eq(400)
          expect(response.body.message).to.eq('Já existe produto com esse nome')
        })
      })
    })
  })

})