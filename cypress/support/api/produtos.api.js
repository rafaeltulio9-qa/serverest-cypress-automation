function getProdutos(query = {}) {
  return cy.request({
    method: 'GET',
    url: `${Cypress.env('apiUrl')}/produtos`,
    failOnStatusCode: false,
    qs: query,
    headers: {
      accept: 'application/json'
    }
  })
}

function getProdutosPorId(idProduto) {
  return cy.request({
    method: 'GET',
    url: `${Cypress.env('apiUrl')}/produtos/${idProduto}`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json'
    }
  })
}

function postProdutos(produto, token) {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/produtos`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: token
    },
    body: produto
  })
}

function putProdutos(idProduto, produto, token) {
  return cy.request({
    method: 'PUT',
    url: `${Cypress.env('apiUrl')}/produtos/${idProduto}`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: token
    },
    body: produto
  })
}

function deleteProdutos(idProduto, token) {
  return cy.request({
    method: 'DELETE',
    url: `${Cypress.env('apiUrl')}/produtos/${idProduto}`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json',
      Authorization: token
    }
  })
}

module.exports = {
  getProdutos,
  getProdutosPorId,
  postProdutos,
  putProdutos,
  deleteProdutos
}