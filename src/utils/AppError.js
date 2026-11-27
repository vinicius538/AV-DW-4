// Erro de regra de negócio, com o código HTTP que deve ser devolvido.
class AppError extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

module.exports = AppError;
