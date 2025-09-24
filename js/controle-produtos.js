//variavel que guarda os produtos que vem da api
let listaProdutos = [];
//variavel para capturar a tabela, table>tbody é o corpo da tabela
let tabelaProduto = document.querySelector("table>tbody");
let btnAdicionar = document.querySelector("#btn-adicionar");
let modalProduto = new bootstrap.Modal(document.querySelector("#modal-produto"));
let modoEdicao = false;

let formModal = {//se mudar a ordem some os dados da tabela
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
    })
    return;
  }

  // Verificar se estou em modo edição, pois se tiver, eu atualizo, se não eu cadastro
  (modoEdicao) ? atualizarProdutoNoBackEnd(produto) : adicionarProdutoNoBackEnd(produto);
});

function limparCamposModal() {
  formModal.id.value = "";
  formModal.nome.value = "";
  formModal.quantidadeEstoque.value = "";
  formModal.valor.value = "";
  formModal.dataCadastro.value = "";
  formModal.observacao.value = "";
}
function obterProdutos() {
  fetch(URL_API + "/produtos", {
    method: "GET",
    headers: {
      authorization: obterToken(),
    },
  }) // Faz a requisição para a URL da API
    .then((response) => response.json()) // Converte a resposta para JSON
    .then((produtos) => {
      // Quando a resposta estiver pronta, executa a função
      /*console.log(produtos); // Exibe os produtos no console*/
      listaProdutos = produtos; // Atribui a lista de produtos à variável listaProdutos
      popularTabela(produtos); // Chama a função para popular a tabela
    });
}

obterProdutos(); // Chama a função para obter os produtos

function popularTabela(produtos) {
  tabelaProduto.textContent = ""; // Limpa a tabela

  produtos = produtos.sort((a, b) => a.nome.localeCompare(b.nome)); // Ordena os produtos pelo nome crescente


  produtos.forEach((produto) => {
    let linha = document.createElement("tr"); // Cria uma linha

    let id = document.createElement("td"); // Cria uma célula
    let nome = document.createElement("td"); // Cria uma célula
    let quantidadeEstoque = document.createElement("td"); // Cria uma célula
    let valor = document.createElement("td"); // Cria uma célula
    let dataCadastro = document.createElement("td"); // Cria uma célula
    let observacao = document.createElement("td"); // Cria uma célula    
    let acoes = document.createElement("td"); // Cria uma célula

    id.textContent = produto.id; // Atribui o valor do ID do produto
    nome.textContent = produto.nome; // Atribui o valor do nome do produto
    quantidadeEstoque.textContent = produto.quantidadeEstoque; // Atribui a categoria do produto
    valor.textContent = `R$ ${produto.valor.toFixed(2)}`; // Atribui o preço do produto
    dataCadastro.textContent = new Date(produto.dataCadastro).toLocaleDateString(); // Atribui a data de cadastro
    observacao.textContent = produto.observacao; // Atribui a descrição do produto
    acoes.innerHTML = `
      <button onclick="editarProduto(${produto.id})" class="btn btn-outline-primary btn-sm mr-3">Editar</button>
      <button onclick="excluirProduto(${produto.id})" class="btn btn-outline-danger btn-sm mr-3">Excluir</button>`; // Botões de ação

    linha.appendChild(id);
    linha.appendChild(nome);
    linha.appendChild(quantidadeEstoque);
    linha.appendChild(valor);
    linha.appendChild(dataCadastro);
    linha.appendChild(observacao);
    linha.appendChild(acoes);

    tabelaProduto.appendChild(linha); // Adiciona a linha na tabela
  });
}

function obterProdutoDoModal() {
  return new Produto({
    id: formModal.id.value,
    nome: formModal.nome.value,
    quantidadeEstoque: formModal.quantidadeEstoque.value,
    valor: parseFloat(formModal.valor.value),
    dataCadastro: formModal.dataCadastro.value
      ? new Date(formModal.dataCadastro.value).toISOString()
      : new Date().toISOString(),
    observacao: formModal.observacao.value,
  });
}

function adicionarProdutoNoBackEnd(produto) {
  fetch(URL_API + "/produtos", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: obterToken(),
    },
    body: JSON.stringify(produto),
  })
    .then((response) => response.json())
    .then((response) => {
      let novoProduto = new Produto(response);
      listaProdutos.push(novoProduto);
      popularTabela(listaProdutos);
      modalProduto.hide();

      Swal.fire({
        title: 'Produto adicionado com sucesso!',
        icon: 'success',
        timer: 5000,
        showConfirmButton: false
      })
    });
}

function editarProduto(id) {
  //Dizer que estou editando
  modoEdicao = true;
  //trocar o texto lá do modal para editarProduto
  formModal.titulo.textContent = "Editar Produto";
  //Preencher os campos do modal com os dados do produto que estou editando.
  let produto = listaProdutos.find((p) => p.id == id);
  atualizarCamposModal(produto);
  //mostrar o modal
  modalProduto.show();
}

function excluirProduto(id) {
  let produto = listaProdutos.find((produto) => produto.id == id);

  Swal.fire({
    title: "Deseja excluir o produto " + produto.nome + "?",
    showCancelButton: true,
    confirmButtonText: "Sim",
    cancelButtonText: "Não",
    showLoaderOnConfirm: true,
    icon: "info",
  }).then((result) => {
    if (result.isConfirmed) {
      excluirProdutoNoBackEnd(id);
    }
  });
}

function excluirProdutoNoBackEnd(id) {
  fetch(URL_API + "/produtos/" + id, {
    method: "DELETE",
    headers: {
      Authorization: obterToken(),
    },
  }).then(() => {
    removerProdutoDaLista(id);
    popularTabela(listaProdutos);

    Swal.fire({
      title: 'Produto excluído com sucesso!',
      icon: 'success',
      timer: 5000,
      showConfirmButton: false
    });
  });
}

function removerProdutoDaLista(id) {
  let indice = listaProdutos.findIndex((produto) => produto.id == id);
  listaProdutos.splice(indice, 1);
}

function atualizarCamposModal(produto) {
  formModal.id.value = produto.id;
  formModal.nome.value = produto.nome;
  formModal.quantidadeEstoque.value = produto.quantidadeEstoque;
  formModal.valor.value = produto.valor.toFixed(2);
  formModal.dataCadastro.value = produto.dataCadastro.substring(0, 10); // Pega só a data
  formModal.observacao.value = produto.observacao;
}

function atualizarProdutoNoBackEnd(produto) {
  fetch(URL_API + "/produtos/" + produto.id, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: obterToken(),
    },
    body: JSON.stringify(produto),
  })
    .then((response) => response.json())
    .then((response) => {
      atualizarProdutoNaTabela(produto);
      modalProduto.hide();

      Swal.fire({
        title: 'Produto atualizado com sucesso!',
        icon: 'success',
        timer: 5000,
        showConfirmButton: false
      });
    });
}

function atualizarProdutoNaTabela(produto) {
  let indice = listaProdutos.findIndex((p) => p.id == produto.id);
  listaProdutos[indice] = produto;

  popularTabela(listaProdutos);
}