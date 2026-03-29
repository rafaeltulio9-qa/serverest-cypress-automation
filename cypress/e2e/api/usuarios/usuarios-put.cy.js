const {
  postUsuarios,
  getUsuariosPorId,
  putUsuarios
} = require('../../../support/api/usuarios.api')

const { buildUsuario } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Usuarios - PUT', { tags: ['@api','@usuarios'] }, () => {

  // CT01 - Validar atualização de usuário com sucesso
  it('deve atualizar usuario com sucesso', { tags: ['@e2e'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      const idUsuario = createResponse.body._id

      const usuarioAtualizado = {
        nome: 'Usuario Atualizado',
        email: `usuario.atualizado.${Date.now()}@qa.com`,
        password: 'novaSenha123',
        administrador: 'true'
      }

      putUsuarios(idUsuario, usuarioAtualizado).then((response) => {
        cy.log(`Response update usuario: ${JSON.stringify(response.body)}`)

        expect(response.status).to.eq(200)
        expect(response.body.message).to.eq('Registro alterado com sucesso')
      })
    })
  })

  // CT02 - Validar comportamento do PUT com id aleatório que não existe
  it('deve criar ou alterar usuario ao realizar PUT com id aleatorio', { tags: ['@smoke'] }, () => {
    const numeroAleatorio = Math.floor(100 + Math.random() * 900)
    const idUsuario = `usuarioInvalido${numeroAleatorio}`

    const usuario = buildUsuario()

    putUsuarios(idUsuario, usuario).then((response) => {
      cy.log(`Response PUT com id aleatorio: ${JSON.stringify(response.body)}`)

      expect([200, 201]).to.include(response.status)

      if (response.status === 200) {
        expect(response.body.message).to.eq('Registro alterado com sucesso')
      }

      if (response.status === 201) {
        expect(response.body.message).to.eq('Cadastro realizado com sucesso')
        expect(response.body).to.have.property('_id')
        expect(response.body._id).to.not.be.empty
      }
    })
  })

  // CT03 - Validar que dados foram realmente atualizados
  it('deve refletir dados atualizados ao consultar usuario', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      const idUsuario = createResponse.body._id

      const usuarioAtualizado = {
        nome: 'Usuario Alterado QA',
        email: `usuario.alterado.${Date.now()}@qa.com`,
        password: 'senhaNova123',
        administrador: 'false'
      }

      putUsuarios(idUsuario, usuarioAtualizado).then((updateResponse) => {
        cy.log(`Response update usuario: ${JSON.stringify(updateResponse.body)}`)

        expect(updateResponse.status).to.eq(200)
        expect(updateResponse.body.message).to.eq('Registro alterado com sucesso')

        getUsuariosPorId(idUsuario).then((getResponse) => {
          cy.log(`Response GET após update: ${JSON.stringify(getResponse.body)}`)

          expect(getResponse.status).to.eq(200)
          expect(getResponse.body.nome).to.eq(usuarioAtualizado.nome)
          expect(getResponse.body.email).to.eq(usuarioAtualizado.email)
          expect(getResponse.body.password).to.eq(usuarioAtualizado.password)
          expect(getResponse.body.administrador).to.eq(usuarioAtualizado.administrador)
        })
      })
    })
  })
})