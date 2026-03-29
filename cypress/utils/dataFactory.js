function gerarDataFormatada() {
  const data = new Date()

  const dd = String(data.getDate()).padStart(2, '0')
  const mm = String(data.getMonth() + 1).padStart(2, '0')
  const yyyy = data.getFullYear()

  return `${dd}${mm}${yyyy}`
}

function gerarTimestampFormatado() {
  const data = new Date()

  const dd = String(data.getDate()).padStart(2, '0')
  const mm = String(data.getMonth() + 1).padStart(2, '0')
  const yyyy = data.getFullYear()
  const hh = String(data.getHours()).padStart(2, '0')
  const min = String(data.getMinutes()).padStart(2, '0')
  const ss = String(data.getSeconds()).padStart(2, '0')
  const ms = String(data.getMilliseconds()).padStart(3, '0')

  return `${dd}${mm}${yyyy}${hh}${min}${ss}${ms}`
}

// =======================
// USUÁRIO
// =======================
function buildUsuario(administrador = 'true') {
  const dataFormatada = gerarDataFormatada()
  const timestamp = gerarTimestampFormatado()
  const random = Math.floor(Math.random() * 1000)

  return {
    nome: `user_qa_${dataFormatada}_${random}`,
    email: `user_qa_${dataFormatada}_${random}@test.com`,
    password: '123@teste',
    administrador
  }
}

// =======================
// PRODUTO
// =======================
function buildProduto() {
  const timestamp = gerarTimestampFormatado()
  const random = Math.floor(100 + Math.random() * 900)

  return {
    nome: `Produto ${timestamp}${random}`,
    preco: 470,
    descricao: 'Mouse',
    quantidade: 381
  }
}

// =======================
// CARRINHO
// =======================
function buildCarrinho(idProduto1, quantidade1 = 1, idProduto2 = null, quantidade2 = 1) {
  const produtos = [
    {
      idProduto: idProduto1,
      quantidade: quantidade1
    }
  ]

  if (idProduto2) {
    produtos.push({
      idProduto: idProduto2,
      quantidade: quantidade2
    })
  }

  return {
    produtos
  }
}

module.exports = {
  buildUsuario,
  buildProduto,
  buildCarrinho
}