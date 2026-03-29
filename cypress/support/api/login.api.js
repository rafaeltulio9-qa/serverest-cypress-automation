function postLogin(email, password) {
  return cy.request({
    method: 'POST',
    url: `${Cypress.env('apiUrl')}/login`,
    failOnStatusCode: false,
    headers: {
      'Content-Type': 'application/json'
    },
    body: {
      email,
      password
    }
  })
}

module.exports = {
  postLogin
}