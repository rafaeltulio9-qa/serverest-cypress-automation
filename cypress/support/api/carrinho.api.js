function getCarrinhos(query = {}) {
  return cy.request({
    method: 'GET',
    url: `${Cypress.env('apiUrl')}/carrinhos`,
    failOnStatusCode: false,
    qs: query,
    headers: {
      accept: 'application/json'
    }
  })
}

function postCarrinhos(carrinho, token) {
  const headers = {
    accept: 'application/json',
    'Content-Type': 'application/json'
  }

  if (token) {
    headers.Authorization = token
  }

  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/carrinhos`,
    failOnStatusCode: false,
    headers,
    body: carrinho
  })
}

function deleteConcluirCompra(token) {
  return cy.request({
    method: 'DELETE',
    url: `${Cypress.env('apiUrl')}/carrinhos/concluir-compra`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json',
      Authorization: token
    }
  })
}

function deleteCancelarCompra(token) {
  return cy.request({
    method: 'DELETE',
    url: `${Cypress.env('apiUrl')}/carrinhos/cancelar-compra`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json',
      Authorization: token
    }
  })
}

module.exports = {
  getCarrinhos,
  postCarrinhos,
  deleteConcluirCompra,
  deleteCancelarCompra
}