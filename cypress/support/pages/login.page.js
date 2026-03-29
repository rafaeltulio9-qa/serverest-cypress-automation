class LoginPage {
  visit() {
    cy.visit('/login')
  }

  preencherEmail(email) {
    cy.get('[data-testid="email"]').should('be.visible').clear().type(email)
  }

  preencherSenha(senha) {
    cy.get('[data-testid="senha"]').should('be.visible').clear().type(senha)
  }

  clicarEntrar() {
    cy.get('[data-testid="entrar"]').should('be.visible').click()
  }

  acessarCadastro() {
    cy.get('[data-testid="cadastrar"]').should('be.visible').click()
  }

  realizarLogin(email, senha) {
    this.preencherEmail(email)
    this.preencherSenha(senha)
    this.clicarEntrar()
  }
}

module.exports = new LoginPage()