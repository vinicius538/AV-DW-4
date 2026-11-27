// Tratamento central de erros: nunca devolve SQL, stack trace ou credenciais.
function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}

// eslint-disable-next-line no-unused-vars
function tratarErros(erro, req, res, next) {
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }
  if (erro.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ erro: 'Já existe um registro com esse valor único.' });
  }
  if (erro.name === 'SequelizeValidationError') {
    return res.status(400).json({ erro: erro.errors.map((e) => e.message).join(' ') });
  }
  if (erro.status >= 400 && erro.status < 500) {
    return res.status(erro.status).json({ erro: erro.message });
  }
  // No log fica só o tipo do erro, útil para depurar sem expor a conexão.
  console.error(`[erro interno] ${req.method} ${req.path}: ${erro.name}`);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
