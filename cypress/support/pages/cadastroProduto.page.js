class CadastroProdutoPage {
  preencherNome(nome) {
    cy.get('[data-testid="nome"]').should('be.visible').clear().type(nome)
  }

  preencherPreco(preco) {
    cy.get('[data-testid="preco"]').should('be.visible').clear().type(String(preco))
  }

  preencherDescricao(descricao) {
    cy.get('[data-testid="descricao"]').should('be.visible').clear().type(descricao)
  }

  preencherQuantidade(quantidade) {
    cy.get('[data-testid="quantity"]').should('be.visible').clear().type(String(quantidade))
  }

  adicionarImagemFake() {
    cy.get('[data-testid="imagem"]').selectFile(
      {
        contents: Cypress.Buffer.from('fake-image-content'),
        fileName: 'produto.png',
        mimeType: 'image/png',
        lastModified: Date.now()
      },
      { force: true }
    )
  }

  clicarCadastrar() {
    cy.get('[data-testid="cadastarProdutos"]').should('be.visible').click()
  }

  cadastrarProduto(produto) {
    this.preencherNome(produto.nome)
    this.preencherPreco(produto.preco)
    this.preencherDescricao(produto.descricao)
    this.preencherQuantidade(produto.quantidade)
    this.adicionarImagemFake()
    this.clicarCadastrar()
  }
}

module.exports = new CadastroProdutoPage()