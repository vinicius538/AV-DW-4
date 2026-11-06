# Evidências de teste (requisições e respostas reais)

## ✅ Consultar configuração
`GET /configuracao`

Status **200** (esperado 200)

```json
{
  "id": 1,
  "cargaMaximaSemanal": "150.00",
  "dataVigencia": "2026-10-01",
  "createdAt": "2026-11-06T02:49:39.000Z",
  "updatedAt": "2026-11-06T02:50:01.000Z"
}
```

## ✅ Cálculo de carga (esperado 72 = 60/10 × 8 × 1,5)
`POST /treinos`

```json
{"codigo":"TESTE-72","jogadorId":1,"dataTreino":"2026-11-02","tipo":"F","duracaoMin":60,"intensidade":8}
```

Status **201** (esperado 201)

```json
{
  "id": 22,
  "codigo": "TESTE-72",
  "jogadorId": 1,
  "dataTreino": "2026-11-02",
  "tipo": "F",
  "duracaoMin": 60,
  "intensidade": 8,
  "carga": 72,
  "updatedAt": "2026-11-06T02:50:15.775Z",
  "createdAt": "2026-11-06T02:50:15.775Z"
}
```

## ✅ Código duplicado
`POST /treinos`

```json
{"codigo":"TESTE-72","jogadorId":1,"dataTreino":"2026-11-02","tipo":"F","duracaoMin":60,"intensidade":8}
```

Status **409** (esperado 409)

```json
{
  "erro": "Código de treino já cadastrado"
}
```

## ✅ Intensidade inválida (11)
`POST /treinos`

```json
{"codigo":"TESTE-X1","jogadorId":1,"dataTreino":"2026-11-02","tipo":"F","duracaoMin":60,"intensidade":11}
```

Status **400** (esperado 400)

```json
{
  "erro": "intensidade deve ser inteira entre 1 e 10"
}
```

## ✅ Intensidade inválida (0)
`POST /treinos`

```json
{"codigo":"TESTE-X2","jogadorId":1,"dataTreino":"2026-11-02","tipo":"F","duracaoMin":60,"intensidade":0}
```

Status **400** (esperado 400)

```json
{
  "erro": "intensidade deve ser inteira entre 1 e 10"
}
```

## ✅ Duração não positiva
`POST /treinos`

```json
{"codigo":"TESTE-X3","jogadorId":1,"dataTreino":"2026-11-02","tipo":"T","duracaoMin":0,"intensidade":5}
```

Status **400** (esperado 400)

```json
{
  "erro": "duracaoMin deve ser inteiro positivo"
}
```

## ✅ Tipo inválido
`POST /treinos`

```json
{"codigo":"TESTE-X4","jogadorId":1,"dataTreino":"2026-11-02","tipo":"Z","duracaoMin":30,"intensidade":5}
```

Status **400** (esperado 400)

```json
{
  "erro": "tipo deve ser F, T ou E"
}
```

## ✅ Posição inválida ao cadastrar jogador
`POST /jogadores`

```json
{"nome":"Teste","posicao":"X"}
```

Status **400** (esperado 400)

```json
{
  "erro": "Dados inválidos",
  "detalhes": [
    "posicao deve ser G, Z, M ou A"
  ]
}
```

## ✅ Treino para atleta inexistente
`POST /treinos`

```json
{"codigo":"TESTE-X5","jogadorId":9999,"dataTreino":"2026-11-02","tipo":"E","duracaoMin":30,"intensidade":5}
```

Status **404** (esperado 404)

```json
{
  "erro": "Jogador não encontrado"
}
```

## ✅ Cadastrar atleta temporário
`POST /jogadores`

```json
{"nome":"Atleta Temporário","posicao":"A"}
```

Status **201** (esperado 201)

```json
{
  "ativo": true,
  "id": 8,
  "nome": "Atleta Temporário",
  "posicao": "A",
  "updatedAt": "2026-11-06T02:50:15.799Z",
  "createdAt": "2026-11-06T02:50:15.799Z"
}
```

## ✅ Desativar atleta (PATCH)
`PATCH /jogadores/8/desativar`

Status **200** (esperado 200)

```json
{
  "id": 8,
  "nome": "Atleta Temporário",
  "posicao": "A",
  "ativo": false,
  "createdAt": "2026-11-06T02:50:15.000Z",
  "updatedAt": "2026-11-06T02:50:15.804Z"
}
```

## ✅ Treino para atleta inativo
`POST /treinos`

```json
{"codigo":"TESTE-X6","jogadorId":8,"dataTreino":"2026-11-02","tipo":"E","duracaoMin":30,"intensidade":5}
```

Status **409** (esperado 409)

```json
{
  "erro": "Jogador inativo não pode receber novos treinos"
}
```

## ✅ Histórico preservado: atleta inativo continua consultável
`GET /jogadores/8`

Status **200** (esperado 200)

```json
{
  "id": 8,
  "nome": "Atleta Temporário",
  "posicao": "A",
  "ativo": false,
  "createdAt": "2026-11-06T02:50:15.000Z",
  "updatedAt": "2026-11-06T02:50:15.000Z"
}
```

## ✅ Excluir treino por código
`DELETE /treinos/TESTE-72`

Status **200** (esperado 200)

```json
{
  "mensagem": "Treino excluído"
}
```

## ✅ Excluir treino inexistente
`DELETE /treinos/NAO-EXISTE`

Status **404** (esperado 404)

```json
{
  "erro": "Treino não encontrado"
}
```

## ✅ Filtrar treinos: tipo F, posição M, período 05–11/10
`GET /treinos?tipo=F&posicao=M&dataInicio=2026-10-05&dataFim=2026-10-11`

Status **200** (esperado 200)

```json
[
  {
    "id": 8,
    "codigo": "TR-008",
    "jogadorId": 4,
    "dataTreino": "2026-10-05",
    "tipo": "F",
    "duracaoMin": 60,
    "intensidade": 8,
    "carga": "72.00",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 4,
      "nome": "Felipe Rocha",
      "posicao": "M",
      "ativo": true
    }
  },
  {
    "id": 9,
    "codigo": "TR-009",
    "jogadorId": 4,
    "dataTreino": "2026-10-07",
    "tipo": "F",
    "duracaoMin": 80,
    "intensidade": 9,
    "carga": "108.00",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 4,
      "nome": "Felipe Rocha",
      "posicao": "M",
      "ativo": true
    }
  }
]
```

## ✅ Treinos do atleta 2
`GET /treinos/jogador/2`

Status **200** (esperado 200)

```json
[
  {
    "id": 3,
    "codigo": "TR-003",
    "jogadorId": 2,
    "dataTreino": "2026-10-05",
    "tipo": "F",
    "duracaoMin": 60,
    "intensidade": 8,
    "carga": "72.00",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "ativo": true
    }
  },
  {
    "id": 4,
    "codigo": "TR-004",
    "jogadorId": 2,
    "dataTreino": "2026-10-08",
    "tipo": "F",
    "duracaoMin": 90,
    "intensidade": 9,
    "carga": "121.50",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "ativo": true
    }
  },
  {
    "id": 5,
    "codigo": "TR-005",
    "jogadorId": 2,
    "dataTreino": "2026-10-10",
    "tipo": "T",
    "duracaoMin": 60,
    "intensidade": 7,
    "carga": "50.40",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "ativo": true
    }
  },
  {
    "id": 14,
    "codigo": "TR-014",
    "jogadorId": 2,
    "dataTreino": "2026-10-13",
    "tipo": "E",
    "duracaoMin": 60,
    "intensidade": 5,
    "carga": "30.00",
    "createdAt": "2026-11-06T02:49:39.000Z",
    "updatedAt": "2026-11-06T02:49:39.000Z",
    "jogador": {
      "id": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "ativo": true
    }
  }
]
```

## ✅ Relatório semana 05–11/10 (usando data de quarta, 2026-10-07)
`GET /relatorios/semanal?data=2026-10-07`

Status **200** (esperado 200)

```json
{
  "semana": {
    "inicio": "2026-10-05",
    "fim": "2026-10-11"
  },
  "criterio": "Rankings (maior/menor carga) e \"por jogador\" consideram apenas jogadores com pelo menos um treino na semana. Em caso de empate, todos os empatados são listados. Risco = carga semanal estritamente maior que o limite.",
  "cargaMaximaSemanal": 150,
  "mensagem": null,
  "totalTreinos": 12,
  "porJogador": [
    {
      "jogadorId": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "cargaSemanal": 243.9,
      "qtdTreinos": 3,
      "status": "RISCO DE SOBRECARGA"
    },
    {
      "jogadorId": 4,
      "nome": "Felipe Rocha",
      "posicao": "M",
      "cargaSemanal": 216,
      "qtdTreinos": 3,
      "status": "RISCO DE SOBRECARGA"
    },
    {
      "jogadorId": 1,
      "nome": "Carlos Silva",
      "posicao": "G",
      "cargaSemanal": 65.7,
      "qtdTreinos": 2,
      "status": "NORMAL"
    },
    {
      "jogadorId": 6,
      "nome": "Henrique Costa",
      "posicao": "A",
      "cargaSemanal": 63,
      "qtdTreinos": 1,
      "status": "NORMAL"
    },
    {
      "jogadorId": 3,
      "nome": "Eduardo Lima",
      "posicao": "Z",
      "cargaSemanal": 56,
      "qtdTreinos": 2,
      "status": "NORMAL"
    },
    {
      "jogadorId": 5,
      "nome": "Gustavo Alves",
      "posicao": "M",
      "cargaSemanal": 50.4,
      "qtdTreinos": 1,
      "status": "NORMAL"
    }
  ],
  "maiorCargaSemanal": {
    "total": 243.9,
    "jogadores": [
      {
        "nome": "Diego Santos",
        "posicao": "Z",
        "qtdTreinos": 3
      }
    ]
  },
  "menorCargaSemanal": {
    "total": 50.4,
    "jogadores": [
      {
        "nome": "Gustavo Alves",
        "posicao": "M",
        "qtdTreinos": 1
      }
    ]
  },
  "jogadoresEmRisco": 2,
  "mediaPorTipo": {
    "F": 
```

## ✅ Relatório semana 12–18/10
`GET /relatorios/semanal?data=2026-10-12`

Status **200** (esperado 200)

```json
{
  "semana": {
    "inicio": "2026-10-12",
    "fim": "2026-10-18"
  },
  "criterio": "Rankings (maior/menor carga) e \"por jogador\" consideram apenas jogadores com pelo menos um treino na semana. Em caso de empate, todos os empatados são listados. Risco = carga semanal estritamente maior que o limite.",
  "cargaMaximaSemanal": 150,
  "mensagem": null,
  "totalTreinos": 8,
  "porJogador": [
    {
      "jogadorId": 5,
      "nome": "Gustavo Alves",
      "posicao": "M",
      "cargaSemanal": 217.5,
      "qtdTreinos": 2,
      "status": "RISCO DE SOBRECARGA"
    },
    {
      "jogadorId": 3,
      "nome": "Eduardo Lima",
      "posicao": "Z",
      "cargaSemanal": 84,
      "qtdTreinos": 1,
      "status": "NORMAL"
    },
    {
      "jogadorId": 6,
      "nome": "Henrique Costa",
      "posicao": "A",
      "cargaSemanal": 72.9,
      "qtdTreinos": 2,
      "status": "NORMAL"
    },
    {
      "jogadorId": 1,
      "nome": "Carlos Silva",
      "posicao": "G",
      "cargaSemanal": 54,
      "qtdTreinos": 1,
      "status": "NORMAL"
    },
    {
      "jogadorId": 4,
      "nome": "Felipe Rocha",
      "posicao": "M",
      "cargaSemanal": 43.2,
      "qtdTreinos": 1,
      "status": "NORMAL"
    },
    {
      "jogadorId": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "cargaSemanal": 30,
      "qtdTreinos": 1,
      "status": "NORMAL"
    }
  ],
  "maiorCargaSemanal": {
    "total": 217.5,
    "jogadores": [
      {
        "nome": "Gustavo Alves",
        "posicao": "M",
        "qtdTreinos": 2
      }
    ]
  },
  "menorCargaSemanal": {
    "total": 30,
    "jogadores": [
      {
        "nome": "Diego Santos",
        "posicao": "Z",
        "qtdTreinos": 1
      }
    ]
  },
  "jogadoresEmRisco": 1,
  "mediaPorTipo": {
    "F": 88.88,
    "T": 4
```

## ✅ Relatório de semana SEM treinos
`GET /relatorios/semanal?data=2026-09-01`

Status **200** (esperado 200)

```json
{
  "semana": {
    "inicio": "2026-08-31",
    "fim": "2026-09-06"
  },
  "criterio": "Rankings (maior/menor carga) e \"por jogador\" consideram apenas jogadores com pelo menos um treino na semana. Em caso de empate, todos os empatados são listados. Risco = carga semanal estritamente maior que o limite.",
  "cargaMaximaSemanal": 150,
  "mensagem": "Nenhum treino registrado nesta semana.",
  "totalTreinos": 0,
  "porJogador": [],
  "maiorCargaSemanal": null,
  "menorCargaSemanal": null,
  "jogadoresEmRisco": 0,
  "mediaPorTipo": {
    "F": null,
    "T": null,
    "E": null
  },
  "porPosicao": {
    "G": {
      "totalTreinos": 0,
      "cargaMediaPorSessao": null
    },
    "Z": {
      "totalTreinos": 0,
      "cargaMediaPorSessao": null
    },
    "M": {
      "totalTreinos": 0,
      "cargaMediaPorSessao": null
    },
    "A": {
      "totalTreinos": 0,
      "cargaMediaPorSessao": null
    }
  }
}
```

## ✅ Relatório com data inválida
`GET /relatorios/semanal?data=abc`

Status **400** (esperado 400)

```json
{
  "erro": "data inválida; use AAAA-MM-DD"
}
```

## ✅ Ajustar limite = 243.9 (igual à carga de Diego)
`PUT /configuracao`

```json
{"cargaMaximaSemanal":243.9,"dataVigencia":"2026-10-01"}
```

Status **200** (esperado 200)

```json
{
  "id": 1,
  "cargaMaximaSemanal": 243.9,
  "dataVigencia": "2026-10-01",
  "createdAt": "2026-11-06T02:49:39.000Z",
  "updatedAt": "2026-11-06T02:50:15.842Z"
}
```

## ✅ Empate no limite: carga == limite NÃO sinaliza risco (0 atletas em risco)
`GET /relatorios/semanal?data=2026-10-05`

Status **200** (esperado 200)

```json
{
  "semana": {
    "inicio": "2026-10-05",
    "fim": "2026-10-11"
  },
  "criterio": "Rankings (maior/menor carga) e \"por jogador\" consideram apenas jogadores com pelo menos um treino na semana. Em caso de empate, todos os empatados são listados. Risco = carga semanal estritamente maior que o limite.",
  "cargaMaximaSemanal": 243.9,
  "mensagem": null,
  "totalTreinos": 12,
  "porJogador": [
    {
      "jogadorId": 2,
      "nome": "Diego Santos",
      "posicao": "Z",
      "cargaSemanal": 243.9,
      "qtdTreinos": 3,
      "status": "NORMAL"
    },
    {
      "jogadorId": 4,
      "nome": "Felipe Rocha",
      "posicao": "M",
      "cargaSemanal": 216,
      "qtdTreinos": 3,
      "status": "NORMAL"
    },
    {
      "jogadorId": 1,
      "nome": "Carlos Silva",
      "posicao": "G",
      "cargaSemanal": 65.7,
      "qtdTreinos": 2,
      "status": "NORMAL"
    },
    {
      "jogadorId": 6,
      "nome": "Henrique Costa",
      "posicao": "A",
      "cargaSemanal": 63,
      "qtdTreinos": 1,
      "status": "NORMAL"
    },
    {
      "jogadorId": 3,
      "nome": "Eduardo Lima",
      "posicao": "Z",
      "cargaSemanal": 56,
      "qtdTreinos": 2,
      "status": "NORMAL"
    },
    {
      "jogadorId": 5,
      "nome": "Gustavo Alves",
      "posicao": "M",
      "cargaSemanal": 50.4,
      "qtdTreinos": 1,
      "status": "NORMAL"
    }
  ],
  "maiorCargaSemanal": {
    "total": 243.9,
    "jogadores": [
      {
        "nome": "Diego Santos",
        "posicao": "Z",
        "qtdTreinos": 3
      }
    ]
  },
  "menorCargaSemanal": {
    "total": 50.4,
    "jogadores": [
      {
        "nome": "Gustavo Alves",
        "posicao": "M",
        "qtdTreinos": 1
      }
    ]
  },
  "jogadoresEmRisco": 0,
  "mediaPorTipo": {
    "F": 87.3,
    "T": 45,
    "
```

## ✅ Restaurar limite 150
`PUT /configuracao`

```json
{"cargaMaximaSemanal":150,"dataVigencia":"2026-10-01"}
```

Status **200** (esperado 200)

```json
{
  "id": 1,
  "cargaMaximaSemanal": 150,
  "dataVigencia": "2026-10-01",
  "createdAt": "2026-11-06T02:49:39.000Z",
  "updatedAt": "2026-11-06T02:50:15.851Z"
}
```

## ✅ Rota inexistente
`GET /xyz`

Status **404** (esperado 404)

```json
{
  "erro": "Rota não encontrada"
}
```

## ✅ JSON malformado
Status **400**

```json
{"erro":"JSON inválido"}
```


---
**Resultado: todos os testes passaram**