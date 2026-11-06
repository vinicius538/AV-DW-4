# API de Treinos Esportivos (Express + Sequelize + MySQL)

Gerencia sessões de treino, calcula a carga e sinaliza **RISCO DE SOBRECARGA** (indicador exclusivamente didático, não é diagnóstico clínico).

## Como executar
```bash
npm install
cp .env.example .env          # preencha DB_USER, DB_PASS etc.
mysql -u root -p -e "CREATE DATABASE treinos_db CHARACTER SET utf8mb4;"
npm run migrate               # cria as tabelas (Sequelize CLI)
npm run seed                  # 6 atletas, 20 treinos, limite = 150
npm start                     # http://localhost:3000  |  Swagger: /docs
npm run test:api              # roda os testes obrigatórios e gera evidencias.md
```

## Estrutura
```
src/config      database.js (instância Sequelize/mysql) e config.js (CLI + .env)
src/models      Jogador, Treino, Configuracao + associações (index.js)
src/services    regras de negócio e acesso a dados (Sequelize)
src/controllers try/catch + códigos HTTP
src/routes      endpoints
EXPLICACAO.md  roteiro para a defesa oral
src/docs        OpenAPI (Swagger UI em /docs)
migrations/     criação das tabelas
seeders/        massa de teste
scripts/        testes automatizados da API
```

## Estratégia de criação das tabelas
**Migrations com Sequelize CLI** (`npm run migrate`). Não há `sync()` na aplicação, portanto não existe risco de `sync({ force: true })` apagar dados. `down` permite reverter (`npx sequelize-cli db:migrate:undo`).

## Regras implementadas
- `carga = (duracaoMin / 10) × intensidade × multiplicador` (F 1,5 · T 1,2 · E 1,0), arredondada a 2 casas e gravada no treino (`calcularCarga()`).
- Semana = segunda a domingo da data informada (`?data=` pode ser qualquer dia da semana).
- Risco somente se carga semanal **>** limite (empate não sinaliza).
- Validações: intensidade 1–10, duração > 0, tipo/posição válidos → **400**; código duplicado ou atleta inativo → **409**; atleta/treino inexistente → **404**; falhas inesperadas → **500** com mensagem genérica (sem credenciais/SQL).
- Desativar atleta só altera `ativo=false`; FK com `ON DELETE RESTRICT` protege o histórico. Treinos novos para inativos são recusados.
- `dataTreino` usa `DATEONLY` (dia do treino, sem fuso).
- `/configuracao` mantém um único registro vigente (PUT cria ou atualiza).

## Relatório semanal (`GET /relatorios/semanal?data=2026-10-05`)
Total de treinos, carga/qtd por jogador, maior e menor carga, jogadores em risco, média por tipo e por posição.
- **Critério:** rankings e "por jogador" consideram só atletas com ≥ 1 treino na semana (informado no campo `criterio`).
- **Empates:** maior/menor carga retornam **todos** os empatados.
- **Semana sem treinos:** total 0, listas vazias, rankings `null`, médias `null` e `mensagem` explicativa.

## Onde Sequelize e async/await foram usados
Todas as funções de `services/` são `async` e usam `await` com métodos do Sequelize, sem SQL manual:
| Função | Métodos |
|---|---|
| cadastrarJogador | `create` |
| listarJogadores | `findAll` + `where` |
| consultarJogador | `findByPk` |
| atualizarJogador / desativarJogador | `instância.update` |
| registrarTreino | `findByPk`, `findOne`, `create` |
| listarTreinos | `findAll` + `include` + `where` + `Op.between/gte/lte` |
| excluirTreino | `findOne` + `destroy` |
| gerarRelatorioSemanal | `count`, `findAll` com `fn('SUM'/'AVG'/'COUNT')`, `col`, `group`, `include`, `Op.between` |
| configuração | `findOne`, `create`, `update` |

## Evidências
Prints do Swagger em `evidencias-swagger/`. `evidencias.md` contém as requisições/respostas reais dos testes (gerado por `npm run test:api`). Os mesmos endpoints podem ser exercitados em `/docs` (Swagger UI).
