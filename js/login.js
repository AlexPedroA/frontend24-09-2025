let btnEntrar = document.getElementById('btn-entrar');
let campoEmail = document.getElementById('email');
let campoSenha = document.getElementById('senha');

//pega um evento de click no botão
btnEntrar.addEventListener('click', () => {
    let email = campoEmail.value;
    let senha = campoSenha.value;
    autenticar(email, senha);
});
function autenticar(email, senha) {
    //Requisição do API funciona de forma assincrona
    fetch(URL_API + '/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'/*tipo de conteudo*/
        },
        body: JSON.stringify({ email, senha })/*corpo da requisição, transforma em stringify*/
    })
        .then(response => response = response.json())/*retorno do fetch convertido em json (então)*/
        .then(json => {
            if (!!json.mensagem) {
                alert(json.mensagem);
                return;
            }
            //salva o token no localstorage
            salvarToken(json.token);
            //salva o usuario no localstorage
            salvarUsuario(json.usuario);
            //tela de carregamento com animação de engrenagem
            mostrarLoading();
            //tempo da tela de carregamento em ms 6s
            setTimeout(() => {
                window.location.href = 'home.html';
            }, 6000);
        })

        .catch(err => {
            console.error('Erro ao autenticar', err);
        });
}

function mostrarLoading() {
    let loading = document.getElementById('loading');
    loading.style.display = 'flex';

    let caixaLogin = document.querySelector('.caixa-login');
    caixaLogin.style.display = 'none';
}
