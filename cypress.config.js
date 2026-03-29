const { defineConfig } = require('cypress')
const registerCyGrep = require('@bahmutov/cy-grep/src/plugin')

const environments = {
  qa: {
    frontendUrl: 'https://front.serverest.dev',
    apiUrl: 'https://serverest.dev'
  },
  hml: {
    frontendUrl: 'https://front.serverest.dev',
    apiUrl: 'https://serverest.dev'
  }
}

const activeEnv = process.env.ENV || 'qa'
const envConfig = environments[activeEnv]

module.exports = defineConfig({
  e2e: {
    baseUrl: envConfig.frontendUrl,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents(on, config) {
      registerCyGrep(config)
      return config
    }
  },
  env: {
    environment: activeEnv,
    frontendUrl: envConfig.frontendUrl,
    apiUrl: envConfig.apiUrl
  },
  video: false,
  viewportWidth: 1366,
  viewportHeight: 768
})