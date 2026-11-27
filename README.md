# API de Treinos Esportivos: carga e risco de sobrecarga

API REST em Node.js com Express, Sequelize e MySQL para o controle semanal dos treinos de um clube de futebol.

> O indicador de risco é **exclusivamente didático** e não corresponde a diagnóstico ou predição clínica de lesão.

## 1. Como executar

Requisitos: Node.js 18 ou superior e MySQL 8 em execução (testado com Node 22 e MySQL 8.0).

**Passo 1. Instalar as dependências**

```bash
npm install
```

**Passo 2. Criar o arquivo `.env`**

```bash
cp .env.example .env      # Windows (cmd): copy .env.example .env
```

Edite o `.env` com o usuário e a senha do seu MySQL.

Se quiser um usuário próprio (opcional), execute no MySQL como administrador:

```sql
CREATE USER 'treinos_user'@'localhost' IDENTIFIED BY 'sua_senha';
GRANT ALL ON treinos_db.* TO 'treinos_user'@'localhost';
GRANT ALL ON treinos_db_test.* TO 'treinos_user'@'localhost';
```

**Passo 3. Criar o banco, as tabelas e a massa de teste**

```bash
npm run db:setup
```

Execute este comando uma única vez. Rodar o seeder de novo gera erro de registro duplicado.
Para recomeçar do zero (**apaga os dados**): `npm run db:undo`, depois `npm run db:migrate` e `npm run db:seed`.

**Passo 4. Iniciar a API**

```bash
npm start
```

- API: http://localhost:3000
- Swagger: http://localhost:3000/api-docs

**Testes automatizados:** `npm test`. Eles usam o banco `DB_NAME_TEST`, que é apagado e recriado; o banco principal não é alterado.

## 2. Estrutura

```
src/
  config/       conexão e configuração do banco
  models/       Jogador, Treino, Configuracao e associações
  migrations/   criação das tabelas
  seeders/      massa de dados de teste
  services/     regras de negócio e acesso a dados (Sequelize)
  controllers/  entrada e saída HTTP (try/catch)
  routes/       endpoints
  middlewares/  tratamento central de erros
  utils/        cálculo de carga, validações e constantes
  docs/         documento OpenAPI (Swagger)
tests/          testes de integração
docs/           evidências das requisições (PDF)
```

## 3. Estratégia de criação das tabelas

Foram usadas **migrations com o Sequelize CLI**. Cada tabela tem um arquivo versionado com `up` (cria) e `down` (desfaz), e o Sequelize registra na tabela `SequelizeMeta` o que já foi aplicado. Assim a estrutura é reproduzível em qualquer máquina e evolui sem perder dados. A aplicação **não usa `sync()`**, muito menos `sync({ force: true })`.

Integridade garantida no banco: `codigo` é `UNIQUE` e a chave estrangeira `treinos.jogadorId` usa `ON DELETE RESTRICT`, o que impede apagar um jogador que tenha histórico.

Associações: `Jogador.hasMany(Treino)` e `Treino.belongsTo(Jogador)` (`src/models/index.js`).

## 4. Regras de negócio

| Tipo | Código | Multiplicador |
|---|---|---|
| Físico | F | 1,5 |
| Técnico | T | 1,2 |
| Estratégico | E | 1,0 |

- Carga = (duração em minutos / 10) × intensidade × multiplicador. É calculada pela API; um valor de `carga` enviado pelo cliente é ignorado.
- Semana de segunda-feira a domingo. Qualquer data dentro dela gera o mesmo relatório.
- `RISCO DE SOBRECARGA` somente se a carga semanal for **estritamente maior** que o limite.
- Rankings consideram apenas jogadores com pelo menos um treino na semana.
- **Empates:** `maiorCargaSemanal` e `menorCargaSemanal` são listas com todos os empatados. Se houver um só jogador na semana, ele aparece nas duas.
- **Semana sem treinos:** resposta 200, totais zerados, rankings vazios, médias `null` e uma mensagem explicativa.
- Jogador desativado não recebe novos treinos, mas o histórico dele continua nas consultas e relatórios.

Decisões onde o enunciado não definia o comportamento:

- Há um único registro de configuração. O `PUT` atualiza o limite, que vale para o relatório de qualquer semana; `dataVigencia` é apenas informativa.
- Sem limite configurado, o relatório informa `LIMITE NÃO CONFIGURADO` e `jogadoresEmRisco: null`.
- Datas são enviadas no formato `AAAA-MM-DD`. O `codigo` é gravado em maiúsculas.

## 5. Endpoints

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/jogadores` | Cadastrar atleta |
| GET | `/jogadores` | Listar atletas |
| GET | `/jogadores/:id` | Consultar atleta |
| PUT | `/jogadores/:id` | Atualizar atleta (`ativo: true` reativa) |
| PATCH | `/jogadores/:id/desativar` | Desativar atleta |
| GET / PUT | `/configuracao` | Consultar ou atualizar o limite |
| POST | `/treinos` | Registrar sessão |
| GET | `/treinos?jogadorId=&tipo=&dataInicio=&dataFim=` | Listar e filtrar |
| GET | `/treinos/jogador/:id` | Treinos do atleta |
| DELETE | `/treinos/:codigo` | Excluir sessão |
| GET | `/relatorios/semanal?data=2026-10-05` | Relatório da semana |

Códigos: 200 (sucesso), 201 (criado), 400 (dados inválidos), 404 (não encontrado), 409 (código duplicado ou jogador inativo) e 500 (erro interno, com mensagem genérica).

## 6. Massa de teste e conferências

O seeder cria **8 atletas** (2 por posição, 1 inativo), **28 treinos** dos três tipos em duas semanas e o limite de **200 pontos**.

### Validação manual de uma carga

Treino `TR001`: físico, 60 minutos, intensidade 8.

(60 / 10) × 8 × 1,5 = 6 × 8 × 1,5 = **72 pontos**

Confronto com a API: `GET /treinos?jogadorId=4&tipo=F&dataInicio=2026-10-05&dataFim=2026-10-05` devolve `"carga": 72`.

### Comparação entre duas semanas (limite 200)

| Atleta | Posição | 05 a 11/10: carga (treinos) | 12 a 18/10: carga (treinos) |
|---|---|---|---|
| Bruno Oliveira | M | **261,3** (3), risco | 54 (1) |
| Diego Souza | Z | **216** (2), risco | 75 (2) |
| Lucas Pereira | Z | 200 (3), empate com o limite: sem risco | **217,2** (2), risco |
| Pedro Almeida | A | 161,4 (3) | **217,2** (2), risco |
| João Ferreira (inativo) | A | 115,2 (2) | sem treinos |
| André Santos | M | 94,8 (2) | 36 (1) |
| Rafael Costa | G | 72 (2) | sem treinos |
| Marcos Silva | G | 68,2 (2) | 36 (1) |
| **Total** | | 19 treinos, 1188,9 pontos, 2 em risco | 9 treinos, 635,4 pontos, 2 em risco |

| Tipo | Semana 1: média (qtd.) | Semana 2: média (qtd.) |
|---|---|---|
| F | 83,06 (8) | 84,75 (4) |
| T | 50,91 (7) | 76,80 (3) |
| E | 42,00 (4) | 33,00 (2) |

| Posição | Semana 1: média por sessão (qtd.) | Semana 2: média por sessão (qtd.) |
|---|---|---|
| G | 35,05 (4) | 36,00 (1) |
| Z | 83,20 (5) | 73,05 (4) |
| M | 71,22 (5) | 45,00 (2) |
| A | 55,32 (5) | 108,60 (2) |

A semana 2 tem empate na maior carga (Lucas e Pedro) e na menor (André e Marcos). A semana de `2026-10-19` não tem treinos.

## 7. Onde Sequelize e async/await foram utilizados

| Função | Arquivo | Sequelize |
|---|---|---|
| `cadastrarJogador()` | `services/jogadorService.js` | `Jogador.create()` |
| `listarJogadores()` | idem | `Jogador.findAll()` |
| `atualizarJogador()` | idem | `findByPk()` e `instancia.update()` |
| `desativarJogador()` | idem | `update({ ativo: false })` |
| `registrarTreino()` | `services/treinoService.js` | `findByPk()`, `findOne()`, `create()` |
| `listarTreinos()` | idem | `findAll()` com `include`, `where`, `Op.between`, `Op.gte`, `Op.lte` |
| `excluirTreino()` | idem | `destroy()` verificando a quantidade removida |
| `calcularCarga()` | `utils/carga.js` | função pura, reutilizada pela API e pelo seeder |
| `salvarConfiguracao()` | `services/configuracaoService.js` | `findOne()`, `update()`, `create()` |
| `gerarRelatorioSemanal()` | `services/relatorioService.js` | `count()`, `sum()`, `findAll()` com `fn`, `col`, `group`, `include`, `Op.between` |

**async/await:** o acesso ao banco é assíncrono. Cada função do service é `async` e usa `await` (ou devolve a Promise do Sequelize); os controllers aguardam o service dentro de `try/catch` e repassam falhas para `next(erro)`. No relatório, `Promise.all` executa as consultas independentes em paralelo.

Nenhuma funcionalidade usa SQL escrito manualmente.

## 8. Tratamento de falhas e segurança

- Credenciais somente no `.env`, que está no `.gitignore`.
- O tratador central (`middlewares/erros.js`) nunca devolve SQL, stack trace ou dados de conexão.
- **Como demonstrar:** pare o MySQL (ou coloque uma senha errada no `.env`), reinicie a API e chame `GET /jogadores`. A resposta é `500 {"erro":"Erro interno do servidor."}`.

## 9. Evidências

`docs/evidencias-swagger.pdf` reúne 23 requisições executadas pelo Swagger UI, com as respostas. Elas foram feitas sobre o banco recém-criado pelo seeder.
