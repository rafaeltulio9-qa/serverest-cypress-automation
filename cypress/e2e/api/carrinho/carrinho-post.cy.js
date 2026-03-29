const { postUsuarios, deleteUsuarios } = require('../../../support/api/usuarios.api')
const { postLogin } = require('../../../support/api/login.api')
const { postProdutos, deleteProdutos } = require('../../../support/api/produtos.api')
const { postCarrinhos } = require('../../../support/api/carrinho.api')
const { buildUsuario, buildProduto, buildCarrinho } = require('../../../utils/dataFactory')

describe('API - Validar funcionamento de Carrinho - POST', { tags: ['@api','@carrinho'] }, () => {
  let usuario
  let token
  let idUsuario
  let idProduto1
  let idProduto2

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
    if (idProduto1) {
      deleteProdutos(idProduto1, token).then((response) => {
        cy.log(`Response delete produto 1: ${JSON.stringify(response.body)}`)
      })
    }

    if (idProduto2) {
      deleteProdutos(idProduto2, token).then((response) => {
        cy.log(`Response delete produto 2: ${JSON.stringify(response.body)}`)
      })
    }

    if (idUsuario) {
      deleteUsuarios(idUsuario).then((response) => {
        cy.log(`Response delete usuario: ${JSON.stringify(response.body)}`)
      })
    }
  })

  // CT01 - Validar cadastro de carrinho com sucesso
  it('deve cadastrar carrinho com sucesso', { tags: ['@smoke'] }, () => {
    const produto = buildProduto()

    postProdutos(produto, token).then((produtoResponse) => {
      cy.log(`Response cadastro produto: ${JSON.stringify(produtoResponse.body)}`)

      expect(produtoResponse.status).to.eq(201)
      idProduto1 = produtoResponse.body._id

      const carrinho = buildCarrinho(idProduto1, 1)

      postCarrinhos(carrinho, token).then((response) => {
        cy.log(`Response cadastro carrinho: ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(201)
        expect(response.body.message).to.eq('Cadastro realizado com sucesso')
        expect(response.body).to.have.property('_id')
      })
    })
  })

  // CT02 - Validar cadastro de carrinho com dois produtos
it('deve cadastrar carrinho com dois produtos', { tags: ['@smoke'] }, () => {
  const usuario = buildUsuario('true')
  const produto1 = buildProduto()
  const produto2 = buildProduto()

  let token
  let idUsuario
  let idProduto1
  let idProduto2

  postUsuarios(usuario).then((userResponse) => {
    cy.log(`Response cadastro usuario: ${JSON.stringify(userResponse.body)}`)

    expect(userResponse.status).to.eq(201)
    idUsuario = userResponse.body._id

    postLogin(usuario.email, usuario.password).then((loginResponse) => {
      cy.log(`Response login: ${JSON.stringify(loginResponse.body)}`)

      expect(loginResponse.status).to.eq(200)
      token = loginResponse.body.authorization

      postProdutos(produto1, token).then((resp1) => {
        cy.log(`Response cadastro produto 1: ${JSON.stringify(resp1.body)}`)

        expect(resp1.status).to.eq(201)
        idProduto1 = resp1.body._id

        postProdutos(produto2, token).then((resp2) => {
          cy.log(`Response cadastro produto 2: ${JSON.stringify(resp2.body)}`)

          expect(resp2.status).to.eq(201)
          idProduto2 = resp2.body._id

          const carrinho = buildCarrinho(idProduto1, 1, idProduto2, 3)

          postCarrinhos(carrinho, token).then((response) => {
            cy.log(`Response cadastro carrinho com dois produtos: ${JSON.stringify(response.body)}`)

            expect(response.status).to.eq(201)
            expect(response.body.message).to.eq('Cadastro realizado com sucesso')
            expect(response.body).to.have.property('_id')
          }).then(() => {
            if (idProduto1) {
              deleteProdutos(idProduto1, token)
            }

            if (idProduto2) {
              deleteProdutos(idProduto2, token)
            }

            if (idUsuario) {
              deleteUsuarios(idUsuario)
            }
          })
        })
      })
    })
  })
})

  // CT03 - Validar erro ao cadastrar carrinho sem token
  it('deve retornar erro ao cadastrar carrinho sem token', { tags: ['@smoke'] }, () => {
    const carrinho = {
      produtos: [
        {
          idProduto: 'BeeJh5lz3k6kSIzA',
          quantidade: 1
        }
      ]
    }

    postCarrinhos(carrinho).then((response) => {
      cy.log(`Response cadastro carrinho sem token: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Token de acesso ausente, inválido, expirado ou usuário do token não existe mais')
    })
  })

})