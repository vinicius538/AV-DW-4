# Roteiro para explicar a solução

## 1. Fluxo de uma requisição
`rota → controller (try/catch, status HTTP) → service (regra de negócio) → model Sequelize → MySQL`
- **Rota** só liga URL ao controller. **Controller** traduz resultado/erro em HTTP. **Service** guarda a regra e o acesso a dados. **Model** define tabela, tipos e validações.

## 2. Sequelize
- `src/config/database.js` cria a conexão (`dialect: 'mysql'`) com credenciais do `.env` (dotenv).
- `define()` cria os models; `DataTypes` (INTEGER, STRING, ENUM, BOOLEAN, DECIMAL, DATEONLY) mapeia para colunas MySQL.
- **Validações no model:** `isIn` (tipo/posição), `min/max` (intensidade 1–10), `min` (duração positiva), `unique` (código).
- Erros do Sequelize viram HTTP em `tratarErro.js`: `SequelizeValidationError` → 400, `SequelizeUniqueConstraintError` → 409, resto → 500 genérico.

## 3. Relacionamentos
- `Jogador.hasMany(Treino)` e `Treino.belongsTo(Jogador)` pela FK `jogadorId`: um jogador tem muitos treinos; cada treino pertence a um jogador.
- `include` faz o JOIN (listar treinos já com nome/posição do jogador; filtrar por posição via `where` dentro do include).
- `onDelete: RESTRICT` impede apagar jogador com histórico; desativar = `ativo=false`.

## 4. Regras de negócio
- `calcularCarga()` (em `calculoService.js`) = (min/10) × intensidade × multiplicador (F 1,5; T 1,2; E 1,0). Ex.: 60 min, int. 8, F → 6 × 8 × 1,5 = **72**.
- A carga é **gravada** no treino (histórico estável mesmo se a regra mudar).
- `semanaDe()` acha a segunda e o domingo da data. Carga semanal = soma das cargas na semana.
- **Risco**: `cargaSemanal > limite` (estritamente). Empate **não** sinaliza.

## 5. Agregações do relatório (`relatorioService.js`)
- `Treino.count({ where: { dataTreino: { [Op.between]: [seg, dom] } } })` → total.
- `findAll` com `fn('SUM')`, `fn('COUNT')`, `group` por jogador + `include` → carga e nº de treinos por jogador.
- `fn('AVG')` agrupado por `tipo` → média por tipo. `AVG/COUNT` agrupado por `jogador.posicao` → por posição.
- Maior/menor: `Math.max/min` sobre o resultado agrupado; **todos** os empatados são retornados.
- Semana sem treinos: zeros, `null` e `mensagem`. Rankings só com atletas com ≥ 1 treino.

## 6. async/await
Consultas ao banco são I/O assíncrono e retornam Promises. `await` pausa **só aquela função** até o MySQL responder, sem bloquear o servidor para outras requisições. `try/catch` captura rejeições (erro de validação, banco indisponível etc.).

## 7. Migrations
Versionam o esquema (`up` cria, `down` desfaz) e rodam só quando chamadas. Evita `sync({force:true})`, que apagaria dados.

## Perguntas prováveis
- *Por que a carga é salva e não recalculada?* Preserva o histórico e simplifica as somas SQL.
- *Por que 409 e não 400 para código duplicado/atleta inativo?* A requisição é válida, mas conflita com o estado atual dos dados.
- *Por que DATEONLY?* Treino é por dia; evita erros de fuso ao definir a semana.
- *Por que service separado do controller?* Regra reutilizável e testável sem HTTP.
