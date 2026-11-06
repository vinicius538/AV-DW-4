// Converte erros em respostas HTTP sem vazar detalhes do banco/credenciais.
function tratarErro(res, err) {
  if (err.status) return res.status(err.status).json({ erro: err.message });
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({ erro: 'Dados inválidos', detalhes: err.errors.map((e) => e.message) });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ erro: 'Registro duplicado' });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ erro: 'Operação viola integridade dos dados' });
  }
  console.error('[ERRO]', err.name, '-', err.message.replace(/password=\S+/gi, '***'));
  return res.status(500).json({ erro: 'Erro interno do servidor' });
}
module.exports = { tratarErro };
