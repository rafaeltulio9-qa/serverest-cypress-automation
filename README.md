# Serverest Cypress Automation

Projeto de automação de testes **E2E (Frontend + API)** utilizando Cypress, com foco em:

- Validação de contratos de API
- Fluxos completos de negócio
- Integração entre frontend e backend
- Boas práticas de arquitetura de testes

---

## Objetivo

Este projeto foi desenvolvido para validar a aplicação **Serverest** através de:

- Testes de contrato por endpoint (API)
- Testes E2E de frontend
- Testes de integração (fluxos completos)
- Garantia de qualidade ponta a ponta

---

## Tecnologias Utilizadas

- Cypress
- JavaScript (Node.js)
- Faker (geração de dados dinâmicos)
- Page Object Model (POM)
- Arquitetura modular por domínio

---

## Instalação do Projeto

### 1. Clonar o repositório

```bash
git clone <https://github.com/rafaeltulio9-qa/serverest-cypress-automation>
cd serverest-cypress-automation
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Instalar Faker

```bash
npm install @faker-js/faker --save-dev
```

---

## Como Executar os Testes

### Modo Interativo (UI do Cypress)

```bash
npx cypress open
```

---

### Modo Headless (CI/CD)

```bash
npx cypress run
```

---

### Execução por ambiente

```bash
ENV=qa npx cypress run
ENV=hml npx cypress run
```

---

### Execução por tags

```bash
npx cypress run --env grepTags=@smoke
```

#### Tags disponíveis:

| Tag | Descrição |
|-----|----------|
| @smoke | Testes rápidos |
| @e2e   | Fluxos completos |
| @integracao | Testes integrados |
| @api | Testes de API |
| @frontend | Testes de UI |

---

## Arquitetura do Projeto

```
cypress/
  e2e/
    api/
      carrinho/
      login/
      produto/
      usuarios/

    integracao/
      fluxo-integrado-api.cy.js
      fluxo-integrado-front.cy.js

  support/
    api/
      *.api.js

    pages/
      login.page.js
      cadastroUsuario.page.js
      cadastroProduto.page.js
      home.page.js

  fixtures/
    data/

  utils/
    dataFactory.js
```

---

## Estratégia de Testes

### Testes de Contrato (API)

Localizados em:

```
cypress/e2e/api/
```

Validações:
- Status Code
- Estrutura de resposta
- Mensagens
- Regras de negócio

---

### Testes de Integração (E2E)

Localizados em:

```
cypress/e2e/integracao/
```

Fluxos completos:

- Cadastro de usuário
- Login
- Cadastro de produto
- Carrinho
- Validação de permissões
- Fluxo de compra

---

### Frontend (POM)

Separação de responsabilidades usando Page Object Model.

---

### Data Factory

Arquivo:

```
cypress/utils/dataFactory.js
```

Responsável por gerar dados dinâmicos.

---

## Cleanup

- Usuários removidos após execução
- Produtos excluídos
- Carrinhos cancelados

---

## Cenários Implementados

### API
- CRUD usuários
- CRUD produtos
- Carrinho
- Login

### Frontend
- Cadastro
- Login
- Permissões
- Carrinho

### Integração
- Fluxos completos

---

## Boas Práticas

- POM
- Data Factory
- Testes independentes
- Execução por tags

---

## Autor

Projeto desenvolvido para demonstração técnica em QA por Rafael Tulio.

---

## Melhorias Futuras

- CI/CD
- Relatórios (Allure)
- Execução paralela
