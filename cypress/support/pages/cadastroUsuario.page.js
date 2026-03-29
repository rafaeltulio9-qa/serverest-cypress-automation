class CadastroUsuarioPage {
  preencherNome(nome) {
    cy.get('[data-testid="nome"]').should('be.visible').clear().type(nome)
  }

  preencherEmail(email) {
    cy.get('[data-testid="email"]').should('be.visible').clear().type(email)
  }

  preencherSenha(senha) {
    cy.get('[data-testid="password"]').should('be.visible').clear().type(senha)
  }

  selecionarAdministrador() {
    cy.get('[data-testid="checkbox"]').check({ force: true })
  }

  clicarCadastrar() {
    cy.get('[data-testid="cadastrar"]').should('be.visible').click()
  }

  cadastrarUsuario({ nome, email, password, administrador = true }) {
    this.preencherNome(nome)
    this.preencherEmail(email)
    this.preencherSenha(password)

    if (administrador) {
      this.selecionarAdministrador()
    }

    this.clicarCadastrar()
  }
}

module.exports = new CadastroUsuarioPage()