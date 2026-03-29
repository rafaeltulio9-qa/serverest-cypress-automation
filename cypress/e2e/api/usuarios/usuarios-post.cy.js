const { postUsuarios, getUsuarios } = require('../../../support/api/usuarios.api')
const { buildUsuario } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Usuarios - POST', { tags: ['@api','@usuarios'] }, () => {

  // CT01 - Validar cadastro de usuário com sucesso
  it('deve cadastrar usuario com sucesso', { tags: ['@e2e'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((response) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body).to.have.property('_id')
      expect(response.body._id).to.not.be.empty
    })
  })

  // CT02 - Validar que não permite cadastrar usuário já existente recuperado no GET /usuarios
  it('deve retornar erro ao cadastrar usuario ja existente recuperado no GET /usuarios', { tags: ['@smoke'] }, () => {
    getUsuarios().then((getResponse) => {
      expect(getResponse.status).to.eq(200)
      expect(getResponse.body).to.have.property('usuarios')
      expect(getResponse.body.usuarios).to.be.an('array').and.not.be.empty

      const usuarioRecuperado = getResponse.body.usuarios.find(
        (item) => item.email && item.password && item.nome
      )

      expect(usuarioRecuperado).to.not.be.undefined

      cy.log(`Usuario recuperado: ${usuarioRecuperado.email}`)

      postUsuarios({
        nome: usuarioRecuperado.nome,
        email: usuarioRecuperado.email,
        password: usuarioRecuperado.password,
        administrador: usuarioRecuperado.administrador
      }).then((response) => {
        cy.log(`Response cadastro usuario existente: ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(400)
        expect(response.body.message).to.eq('Este email já está sendo usado')
      })
    })
  })

  // CT03 - Validar cadastro de usuário não administrador com sucesso
  it('deve cadastrar usuario nao administrador com sucesso', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario('false')

    postUsuarios(usuario).then((response) => {
      cy.log(`Response cadastro usuario nao admin: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(201)
      expect(response.body.message).to.eq('Cadastro realizado com sucesso')
      expect(response.body).to.have.property('_id')
      expect(response.body._id).to.not.be.empty
    })
  })

  // CT04 - Validar erro ao cadastrar usuario sem nome
  it('deve retornar erro ao cadastrar usuario sem nome', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    usuario.nome = ''

    postUsuarios(usuario).then((response) => {
      cy.log(`Response sem nome: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.have.property('nome')
      expect(response.body.nome).to.eq('nome não pode ficar em branco')
    })
  })

  // CT05 - Validar erro ao cadastrar usuario sem email
  it('deve retornar erro ao cadastrar usuario sem email', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    usuario.email = ''

    postUsuarios(usuario).then((response) => {
      cy.log(`Response sem email: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.have.property('email')
      expect(response.body.email).to.eq('email não pode ficar em branco')
    })
  })

  // CT06 - Validar erro ao cadastrar usuario com email inválido
  it('deve retornar erro ao cadastrar usuario com email invalido', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    usuario.email = 'email-invalido'

    postUsuarios(usuario).then((response) => {
      cy.log(`Response email invalido: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.have.property('email')
      expect(response.body.email).to.eq('email deve ser um email válido')
    })
  })

  // CT07 - Validar erro ao cadastrar usuario sem password
  it('deve retornar erro ao cadastrar usuario sem password', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    usuario.password = ''

    postUsuarios(usuario).then((response) => {
      cy.log(`Response sem password: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.have.property('password')
      expect(response.body.password).to.eq('password não pode ficar em branco')
    })
  })

  // CT08 - Validar erro ao cadastrar usuario com administrador inválido
  it('deve retornar erro ao cadastrar usuario com administrador invalido', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    usuario.administrador = 'abc'

    postUsuarios(usuario).then((response) => {
      cy.log(`Response administrador invalido: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(400)
      expect(response.body).to.have.property('administrador')
      expect(response.body.administrador).to.eq("administrador deve ser 'true' ou 'false'")
    })
  })

})