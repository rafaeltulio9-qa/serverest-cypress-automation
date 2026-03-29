const { buildUsuario, buildProduto } = require('../../utils/dataFactory')
const { postUsuarios, getUsuarios, deleteUsuarios } = require('../../support/api/usuarios.api')
const { postLogin } = require('../../support/api/login.api')
const { getProdutos, deleteProdutos } = require('../../support/api/produtos.api')
const { deleteCancelarCompra } = require('../../support/api/carrinho.api')

const loginPage = require('../../support/pages/login.page')
const cadastroUsuarioPage = require('../../support/pages/cadastroUsuario.page')
const cadastroProdutoPage = require('../../support/pages/cadastroProduto.page')
const homePage = require('../../support/pages/home.page')

describe('Frontend - Fluxo Integrado para validar navegação e fluxos funcionais', { tags: ['@integracao'] }, () => {
    let frontendData

    const contexto = {
        usuarioCriadoTela: null,
        usuarioAdmin: null,
        usuarioNaoAdmin: null,
        produtoCriado: null
    }

    before(() => {
        cy.fixture('data/frontend').then((data) => {
            frontendData = data
        })
    })

    afterEach(() => {
        cy.wrap(null).then(() => {
            // limpar carrinho do usuário não admin, se existir
            if (contexto.usuarioNaoAdmin?.email) {
                return postLogin(contexto.usuarioNaoAdmin.email, contexto.usuarioNaoAdmin.password).then((loginResponse) => {
                    if (loginResponse.status === 200 && loginResponse.body.authorization) {
                        return deleteCancelarCompra(loginResponse.body.authorization).then((response) => {
                            cy.log(`Response limpar carrinho usuario nao admin: ${JSON.stringify(response.body)}`)
                        })
                    }
                })
            }
        }).then(() => {
            // limpar produto criado, se existir
            if (contexto.produtoCriado?.nome && contexto.usuarioAdmin?.email) {
                return postLogin(contexto.usuarioAdmin.email, contexto.usuarioAdmin.password).then((loginResponse) => {
                    if (loginResponse.status === 200 && loginResponse.body.authorization) {
                        const tokenAdmin = loginResponse.body.authorization

                        return getProdutos({ nome: contexto.produtoCriado.nome }).then((getResponse) => {
                            const produto = getResponse.body?.produtos?.find(
                                (item) => item.nome === contexto.produtoCriado.nome
                            )

                            if (produto?._id) {
                                return deleteProdutos(produto._id, tokenAdmin).then((response) => {
                                    cy.log(`Response delete produto: ${JSON.stringify(response.body)}`)
                                })
                            }
                        })
                    }
                })
            }
        }).then(() => {
            // limpar usuário criado pela UI
            if (contexto.usuarioCriadoTela?.email) {
                return getUsuarios({ email: contexto.usuarioCriadoTela.email }).then((response) => {
                    const usuario = response.body?.usuarios?.find(
                        (item) => item.email === contexto.usuarioCriadoTela.email
                    )

                    if (usuario?._id) {
                        return deleteUsuarios(usuario._id).then((deleteResponse) => {
                            cy.log(`Response delete usuario criado na UI: ${JSON.stringify(deleteResponse.body)}`)
                        })
                    }
                })
            }
        }).then(() => {
            // limpar usuário admin criado via API
            if (contexto.usuarioAdmin?.email) {
                return getUsuarios({ email: contexto.usuarioAdmin.email }).then((response) => {
                    const usuario = response.body?.usuarios?.find(
                        (item) => item.email === contexto.usuarioAdmin.email
                    )

                    if (usuario?._id) {
                        return deleteUsuarios(usuario._id).then((deleteResponse) => {
                            cy.log(`Response delete usuario admin: ${JSON.stringify(deleteResponse.body)}`)
                        })
                    }
                })
            }
        }).then(() => {
            // limpar usuário não admin criado via API
            if (contexto.usuarioNaoAdmin?.email) {
                return getUsuarios({ email: contexto.usuarioNaoAdmin.email }).then((response) => {
                    const usuario = response.body?.usuarios?.find(
                        (item) => item.email === contexto.usuarioNaoAdmin.email
                    )

                    if (usuario?._id) {
                        return deleteUsuarios(usuario._id).then((deleteResponse) => {
                            cy.log(`Response delete usuario nao admin: ${JSON.stringify(deleteResponse.body)}`)
                        })
                    }
                })
            }
        }).then(() => {
            contexto.usuarioCriadoTela = null
            contexto.usuarioAdmin = null
            contexto.usuarioNaoAdmin = null
            contexto.produtoCriado = null
        })
    })

    // CT01 - Cadastrar usuário via UI e validar que está logando com sucesso
    it('E2E - Cadastrar usuario via UI e validar login com sucesso', { tags: ['@e2e'] }, () => {
        contexto.usuarioCriadoTela = buildUsuario('true')

        loginPage.visit()
        loginPage.acessarCadastro()

        cadastroUsuarioPage.cadastrarUsuario({
            nome: contexto.usuarioCriadoTela.nome,
            email: contexto.usuarioCriadoTela.email,
            password: contexto.usuarioCriadoTela.password,
            administrador: true
        })

        cy.log(`Usuário criado via UI: ${contexto.usuarioCriadoTela.nome} | ${contexto.usuarioCriadoTela.email}`)

        homePage.validarAdminLogado()
    })

    // CT02 - Validar que usuário não admin não tem permissão de acessar menu de cadastro
    it('E2E - Validar que usuario nao admin nao tem permissao para acessar menus de cadastro e realizar logout', { tags: ['@e2e'] }, () => {
        contexto.usuarioNaoAdmin = buildUsuario('false')

        postUsuarios(contexto.usuarioNaoAdmin).then((response) => {
            expect(response.status).to.eq(201)

            loginPage.visit()
            loginPage.realizarLogin(contexto.usuarioNaoAdmin.email, contexto.usuarioNaoAdmin.password)

            homePage.validarUsuarioLogado()
            homePage.validarMenusVisiveis(frontendData.menusNaoAdminVisiveis)
            homePage.validarMenusNaoVisiveis(frontendData.menusNaoAdminOcultos)
            homePage.logout()

            cy.url().should('include', frontendData.rotas.login)
        })
    })

    // CT03 - Validar listagem de produtos e adicionar no carrinho
    it('E2E - Cadastrar produto com admin e validar que usuario nao admin encontra e adiciona no carrinho', { tags: ['@e2e'] }, () => {
        contexto.usuarioAdmin = buildUsuario('true')
        contexto.usuarioNaoAdmin = buildUsuario('false')
        contexto.produtoCriado = buildProduto()

        postUsuarios(contexto.usuarioAdmin).then((adminResponse) => {
            expect(adminResponse.status).to.eq(201)

            return postUsuarios(contexto.usuarioNaoAdmin)
        }).then((naoAdminResponse) => {
            expect(naoAdminResponse.status).to.eq(201)

            // login admin pela UI
            loginPage.visit()
            loginPage.realizarLogin(contexto.usuarioAdmin.email, contexto.usuarioAdmin.password)

            homePage.validarAdminLogado()
            homePage.acessarMenuCadastrarProdutos()

            cadastroProdutoPage.cadastrarProduto(contexto.produtoCriado)

            // esperar o cadastro finalizar de verdade
            cy.url().should('include', '/admin/listarprodutos')
            cy.contains(contexto.produtoCriado.nome).should('be.visible')

            homePage.logout()
            cy.url().should('include', frontendData.rotas.login)

            // validar via API que o usuário não-admin está apto a logar
            return postLogin(contexto.usuarioNaoAdmin.email, contexto.usuarioNaoAdmin.password)
        }).then((loginApiResponse) => {
            expect(loginApiResponse.status).to.eq(200)

            // garante tela de login limpa antes do próximo login
            loginPage.visit()
            loginPage.realizarLogin(contexto.usuarioNaoAdmin.email, contexto.usuarioNaoAdmin.password)

            homePage.validarUsuarioLogado()

            homePage.pesquisarProduto(contexto.produtoCriado.nome)
            homePage.validarProdutoExibido(contexto.produtoCriado.nome)

            homePage.adicionarNaLista()
            homePage.adicionarNoCarrinho()
            homePage.validarRedirecionamentoCarrinho()

            homePage.logout()
            cy.url().should('include', frontendData.rotas.login)
        })
    })

})