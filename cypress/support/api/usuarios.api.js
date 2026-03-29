function getUsuarios(query = {}) {
  return cy.request({
    method: 'GET',
    url: `${Cypress.env('apiUrl')}/usuarios`,
    failOnStatusCode: false,
    qs: query,
    headers: {
      accept: 'application/json'
    }
  })
}

function getUsuariosPorId(idUsuario) {
  return cy.request({
    method: 'GET',
    url: `${Cypress.env('apiUrl')}/usuarios/${idUsuario}`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json'
    }
  })
}

function postUsuarios(usuario) {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/usuarios`,
    failOnStatusCode: false,
    headers: {
      'Content-Type': 'application/json'
    },
    body: usuario
  })
}

function deleteUsuarios(idUsuario) {
  return cy.request({
    method: 'DELETE',
    url: `${Cypress.env('apiUrl')}/usuarios/${idUsuario}`,
    failOnStatusCode: false,
    headers: {
      accept: 'application/json'
    }
  })
}

function putUsuarios(idUsuario, usuario) {
  return cy.request({
    method: 'PUT',
    url: `${Cypress.env('apiUrl')}/usuarios/${idUsuario}`,
    failOnStatusCode: false,
    headers: {
      'Content-Type': 'application/json'
    },
    body: usuario
  })
}

module.exports = {
  getUsuarios,
  getUsuariosPorId,
  postUsuarios,
  deleteUsuarios,
  putUsuarios
}