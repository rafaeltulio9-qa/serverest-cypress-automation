const { getUsuarios, postUsuarios } = require('../../../support/api/usuarios.api')
const { buildUsuario } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Usuarios - GET', { tags: ['@api','@usuarios'] }, () => {

  // CT01 - Validar listagem de usuários sem informar parâmetros
  it('deve listar usuarios com sucesso sem parametros', { tags: ['@smoke'] }, () => {
    getUsuarios().then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('usuarios')
      expect(response.body.usuarios).to.be.an('array')
    })
  })

  // CT02 - Validar listagem de usuário filtrando por nome via query param
  it('deve retornar usuario ao filtrar por nome', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      cy.log(`Create user response: ${JSON.stringify(createResponse.body)}`)
      expect(createResponse.status).to.eq(201)

      getUsuarios({ nome: usuario.nome }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('quantidade')
        expect(response.body).to.have.property('usuarios')
        expect(response.body.quantidade).to.eq(1)
        expect(response.body.usuarios).to.be.an('array')

        const usuarioRetornado = response.body.usuarios[0]

        cy.log(`Usuario retornado por nome: ${usuarioRetornado.nome}`)

        expect(usuarioRetornado.nome).to.eq(usuario.nome)
        expect(usuarioRetornado.email).to.eq(usuario.email)
        expect(usuarioRetornado.administrador).to.eq(usuario.administrador)
        expect(usuarioRetornado).to.have.property('_id')
      })
    })
  })

  // CT03 - Validar listagem de usuário filtrando por email via query param
  it('deve retornar usuario ao filtrar por email', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      cy.log(`Create user response: ${JSON.stringify(createResponse.body)}`)
      expect(createResponse.status).to.eq(201)

      getUsuarios({ email: usuario.email }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('quantidade')
        expect(response.body).to.have.property('usuarios')
        expect(response.body.quantidade).to.eq(1)
        expect(response.body.usuarios).to.be.an('array')

        const usuarioRetornado = response.body.usuarios[0]

        cy.log(`Usuario retornado por email: ${usuarioRetornado.email}`)

        expect(usuarioRetornado.nome).to.eq(usuario.nome)
        expect(usuarioRetornado.email).to.eq(usuario.email)
        expect(usuarioRetornado.administrador).to.eq(usuario.administrador)
        expect(usuarioRetornado).to.have.property('_id')
      })
    })
  })

  // CT04 - Validar listagem de usuário filtrando por id via query param
  it('deve retornar usuario ao filtrar por id', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      cy.log(`Create user response: ${JSON.stringify(createResponse.body)}`)
      expect(createResponse.status).to.eq(201)

      const idUsuario = createResponse.body._id

      getUsuarios({ _id: idUsuario }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('quantidade')
        expect(response.body).to.have.property('usuarios')
        expect(response.body.quantidade).to.eq(1)
        expect(response.body.usuarios).to.be.an('array')

        const usuarioRetornado = response.body.usuarios[0]

        cy.log(`Usuario retornado por id: ${usuarioRetornado._id}`)

        expect(usuarioRetornado._id).to.eq(idUsuario)
        expect(usuarioRetornado.nome).to.eq(usuario.nome)
        expect(usuarioRetornado.email).to.eq(usuario.email)
        expect(usuarioRetornado.administrador).to.eq(usuario.administrador)
      })
    })
  })

  // CT05 - Validar listagem de usuários filtrando por administrador via query param
  it('deve listar usuarios ao filtrar por administrador', { tags: ['@smoke'] }, () => {
    getUsuarios({ administrador: 'true' }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.have.property('quantidade')
      expect(response.body).to.have.property('usuarios')
      expect(response.body.usuarios).to.be.an('array')

      cy.log(`Quantidade de usuarios administradores retornados: ${response.body.quantidade}`)

      response.body.usuarios.forEach((usuario) => {
        expect(usuario.administrador).to.eq('true')
      })
    })
  })

  // CT06 - Validar listagem de usuário filtrando por password via query param
  it('deve retornar usuario ao filtrar por password', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      cy.log(`Create user response: ${JSON.stringify(createResponse.body)}`)
      expect(createResponse.status).to.eq(201)

      getUsuarios({ password: usuario.password }).then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body).to.have.property('quantidade')
        expect(response.body).to.have.property('usuarios')
        expect(response.body.usuarios).to.be.an('array')

        const usuarioRetornado = response.body.usuarios.find(
          (item) => item.email === usuario.email
        )

        expect(usuarioRetornado).to.not.be.undefined

        cy.log(`Usuario retornado por password: ${usuarioRetornado.email}`)

        expect(usuarioRetornado.nome).to.eq(usuario.nome)
        expect(usuarioRetornado.email).to.eq(usuario.email)
        expect(usuarioRetornado.password).to.eq(usuario.password)
        expect(usuarioRetornado.administrador).to.eq(usuario.administrador)
        expect(usuarioRetornado).to.have.property('_id')
      })
    })
  })
})