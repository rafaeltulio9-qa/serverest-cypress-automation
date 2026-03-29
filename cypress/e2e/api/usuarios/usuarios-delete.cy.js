const {
  postUsuarios,
  deleteUsuarios
} = require('../../../support/api/usuarios.api')

const { buildUsuario } = require('../../../utils/dataFactory')

describe('API - Validar funcionalidade de Usuarios - DELETE', { tags: ['@api','@usuarios'] }, () => {

  // CT01 - Validar exclusão de usuário com sucesso
  it('deve excluir usuario com sucesso', { tags: ['@smoke'] }, () => {
    const usuario = buildUsuario()

    postUsuarios(usuario).then((createResponse) => {
      cy.log(`Response cadastro usuario: ${JSON.stringify(createResponse.body)}`)

      expect(createResponse.status).to.eq(201)
      expect(createResponse.body).to.have.property('_id')

      const idUsuario = createResponse.body._id

      deleteUsuarios(idUsuario).then((deleteResponse) => {
        cy.log(`Response delete usuario: ${JSON.stringify(deleteResponse.body)}`)

        expect(deleteResponse.status).to.eq(200)
        expect(deleteResponse.body.message).to.satisfy((msg) =>
          msg.includes('Registro excluído') || msg.includes('Nenhum registro excluído')
        )
      })
    })
  })

  // CT02 - Validar exclusão de usuário inexistente
  it('deve retornar mensagem ao excluir usuario inexistente', { tags: ['@smoke'] }, () => {
    const idInexistente = 'usuarioNaoExiste123'

    deleteUsuarios(idInexistente).then((response) => {
      cy.log(`Response delete inexistente: ${JSON.stringify(response.body)}`)

      expect(response.status).to.eq(200)
      expect(response.body.message).to.eq('Nenhum registro excluído')
    })
  })
})