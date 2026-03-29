class HomePage {
  validarAdminLogado() {
    cy.location('pathname', { timeout: 10000 }).should('include', '/admin/home')
    cy.get('[data-testid="logout"]', { timeout: 10000 }).should('be.visible')
  }

  validarUsuarioLogado() {
    cy.location('pathname', { timeout: 10000 }).should('not.include', '/login')
    cy.get('[data-testid="logout"]', { timeout: 10000 }).should('be.visible')
  }

  validarMenusVisiveis(menus) {
    menus.forEach((menu) => {
      cy.contains('a,button,li', menu).should('be.visible')
    })
  }

  validarMenusNaoVisiveis(menus) {
    menus.forEach((menu) => {
      cy.contains('a,button,li', menu).should('not.exist')
    })
  }

  acessarMenuCadastrarProdutos() {
    cy.contains('a,button', 'Cadastrar Produtos').should('be.visible').click()
  }

  pesquisarProduto(nomeProduto) {
    cy.get('[data-testid="pesquisar"]').should('be.visible').clear().type(nomeProduto)
    cy.get('[data-testid="botaoPesquisar"]').should('be.visible').click()
  }

  validarProdutoExibido(nomeProduto) {
    cy.contains(nomeProduto).should('be.visible')
  }

  adicionarNaLista() {
    cy.get('[data-testid="adicionarNaLista"]').first().should('be.visible').click()
  }

  adicionarNoCarrinho() {
    cy.get('[data-testid="adicionar carrinho"]').first().should('be.visible').click()
  }

  validarRedirecionamentoCarrinho() {
    cy.location('pathname', { timeout: 10000 }).should('include', '/carrinho')
  }

  logout() {
    cy.get('[data-testid="logout"]', { timeout: 10000 }).should('be.visible').click()
  }
}

module.exports = new HomePage()