//variável que guarda os produtos que vem da API
let listaProdutos = [];
let tabelaProduto = document.querySelector("table>tbody");
let btnAdicionar = document.querySelector("#btn-adicionar");
let modalProduto = new bootstrap.Modal(document.querySelector("#modal-produto"));
let modoEdicao = false;

let formModal = {
  titulo: document.querySelector("h4.modal-title"),
  id: document.querySelector("#id"),
  nome: document.querySelector("#nome"),
  quantidadeEstoque: document.querySelector("#quantidadeEstoque"),
  valor: document.querySelector("#valor"),
  dataCadastro: document.querySelector("#dataCadastro"),
  observacao: document.querySelector("#observacao"),
  btnSalvar: document.querySelector("#btn-salvar"),
  btnCancelar: document.querySelector("#btn-cancelar"),
};

// Função para obter os produtos
function obterProdutos() {
  fetch(URL_API + "/produtos", {
    method: "GET",
    headers: {
      authorization: obterToken(),
    },
  })
    .then((response) => response.json())
    .then((produtos) => {
      listaProdutos = produtos;
      popularTabela(produtos);
    });
}

obterProdutos(); // Chama a função para obter os produtos

// Função para popular a tabela
function popularTabela(produtos) {
  tabelaProduto.textContent = ""; // Limpa a tabela
  produtos = produtos.sort((a, b) => a.nome.localeCompare(b.nome)); // Ordena os produtos

  produtos.forEach((produto) => {
    let linha = document.createElement("tr");

    let id = document.createElement("td");
    let nome = document.createElement("td");
    let quantidadeEstoque = document.createElement("td");
    let valor = document.createElement("td");
    let dataCadastro = document.createElement("td");
    let observacao = document.createElement("td");
    let acoes = document.createElement("td");

    id.textContent = produto.id;
    nome.textContent = produto.nome;
    quantidadeEstoque.textContent = produto.quantidadeEstoque;
    valor.textContent = `R$ ${produto.valor.toFixed(2)}`;
    dataCadastro.textContent = new Date(produto.dataCadastro).toLocaleDateString();
    observacao.textContent = produto.observacao;
    acoes.innerHTML = `
      <button onclick="editarProduto(${produto.id})" class="btn btn-outline-primary btn-sm mr-3">Editar</button>
      <button onclick="excluirProduto(${produto.id})" class="btn btn-outline-danger btn-sm mr-3">Excluir</button>
    `;

    linha.appendChild(id);
    linha.appendChild(nome);
    linha.appendChild(quantidadeEstoque);
    linha.appendChild(valor);
    linha.appendChild(dataCadastro);
    linha.appendChild(observacao);
    linha.appendChild(acoes);

    tabelaProduto.appendChild(linha);
  });
}

// Função para pesquisar produtos
function pesquisarProdutos() {
  const pesquisa = document.getElementById('searchInput').value.toLowerCase();

  // Filtra os produtos com base no nome
  const produtosFiltrados = listaProdutos.filter(produto =>
    produto.nome.toLowerCase().includes(pesquisa)
  );

  // Popular a tabela com os produtos filtrados
  popularTabela(produtosFiltrados);
}

// Event listener do botão de adicionar
btnAdicionar.addEventListener("click", () => {
  formModal.titulo.textContent = "Adicionar Produto";
  limparCamposModal();
  modalProduto.show();
});

formModal.btnSalvar.addEventListener("click", () => {
  let produto = obterProdutoDoModal();
  if (!produto.validar()) {
    Swal.fire({
      title: 'Preencha todos os campos',
      icon: 'warning',
      confirmButtonText: 'OK',
    });
    return;
  }

  // Verificar se estou em modo edição, pois se tiver, eu atualizo, se não eu cadastro
  (modoEdicao) ? atualizarProdutoNoBackEnd(produto) : adicionarProdutoNoBackEnd(produto);
});

// Função de limpar campos do modal
function limparCamposModal() {
  formModal.id.value = "";
  formModal.nome.value = "";
  formModal.quantidadeEstoque.value = "";
  formModal.valor.value = "";
  formModal.dataCadastro.value = "";
  formModal.observacao.value = "";
}

// Função para obter produto do modal
function obterProdutoDoModal() {
  return new Produto({
    id: formModal.id.value,
    nome: formModal.nome.value,
    quantidadeEstoque: formModal.quantidadeEstoque.value,
    valor: parseFloat(formModal.valor.value),
    dataCadastro: formModal.dataCadastro.value ? new Date(formModal.dataCadastro.value).toISOString() : new Date().toISOString(),
    observacao: formModal.observacao.value,
  });
}

// Chame esta função no seu código para inicializar a busca
document.querySelector("#searchInput").addEventListener("input", pesquisarProdutos);



