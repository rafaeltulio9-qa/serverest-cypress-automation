const { postLogin } = require('../../../support/api/login.api')
const { getUsuarios, postUsuarios } = require('../../../support/api/usuarios.api')
const { buildUsuario } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Login', { tags: ['@api','@login'] }, () => {

  // CT01 - Validar login com sucesso utilizando usuário criado dinamicamente via API
  it('deve realizar login com sucesso com usuario criado dinamicamente', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      expect(createResponse.status).to.eq(201)

      postLogin(usuario.email, usuario.password).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Login realizado com sucesso')
        expect(response.body.authorization).to.contain('Bearer')
      })
    })
  })

  // CT02 - Validar login com sucesso utilizando usuário recuperado via GET /usuarios
  it('deve realizar login com sucesso usando usuario recuperado no GET /usuarios', { tags: ['@smoke'] }, () => {
    getUsuarios().then((getResponse) => {
      expect(getResponse.status).to.eq(200)
      expect(getResponse.body.usuarios).to.be.an('array').and.not.be.empty

      const usuario = getResponse.body.usuarios.find(
        (item) => item.email && item.password
      )

      expect(usuario).to.not.be.undefined

      cy.log(`Usuario recuperado: ${usuario.email}`)

      postLogin(usuario.email, usuario.password).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Login realizado com sucesso')
        expect(response.body.authorization).to.not.be.empty
      })
    })
  })

  // CT03 - Validar erro ao tentar realizar login com usuário inexistente
  it('deve retornar erro ao tentar login com usuario inexistente', { tags: ['@smoke'] }, () => {
    postLogin(`naoexiste.${Date.now()}@qa.com`, '123456').then((response) => {
      expect(response.status).to.eq(401)
      expect(response.body.message).to.eq('Email e/ou senha inválidos')
    })
  })

  // CT04 - Validar erro ao tentar realizar login com senha incorreta
  it('deve retornar erro ao tentar login com senha incorreta', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      expect(createResponse.status).to.eq(201)

      postLogin(usuario.email, 'senhaErrada').then((response) => {
        expect(response.status).to.eq(401)
        expect(response.body.message).to.eq('Email e/ou senha inválidos')
      })
    })
  })
})