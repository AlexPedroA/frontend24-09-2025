class Produto {
    constructor(obj){
        obj = obj || {}; // Tratamento para evitar erro de propriedade undefined

        this.id = obj.id;
        this.nome = obj.nome;
        this.observacao = obj.observacao;
        this.valor = obj.valor;
        this.quantidadeEstoque = obj.quantidadeEstoque;
        this.dataCadastro = obj.dataCadastro;
    }

    validar(){
        return !!(this.nome && this.observacao && this.valor && this.quantidadeEstoque);
    }
}