# Financy — Back-end

API GraphQL para autenticação, categorias e transações.

O banco usa Prisma 6 e SQLite, com os models `User`, `Category` e `Transaction`. Valores monetários ficam em centavos.

## Pré-requisitos

- Node.js 20 ou superior
- npm

## Como rodar

```bash
cd backend
cp .env.example .env
```

No Windows PowerShell, use `Copy-Item .env.example .env` no lugar de `cp`.

Preencha `JWT_SECRET` no `.env` antes de subir a API. Qualquer texto local serve, por exemplo `financy-local-dev-secret`. As demais variáveis já vêm com valores de desenvolvimento no `.env.example`.

```bash
npm install
npx prisma migrate dev
npm run generate
npm run dev
```

A API GraphQL fica disponível em `http://localhost:4000/graphql`.

Query de verificação:

```graphql
query {
  health
}
```

## Autenticação

`register` e `login` são públicos e devolvem `token` + `user` (sem senha). A query `me` exige o header `Authorization: Bearer <token>`.

```graphql
mutation {
  register(data: { name: "Ana", email: "ana@financy.dev", password: "12345678" }) {
    token
    user {
      id
      name
      email
    }
  }
}
```

```graphql
mutation {
  login(data: { email: "ana@financy.dev", password: "12345678" }) {
    token
    user {
      id
      name
      email
    }
  }
}
```

```graphql
query {
  me {
    id
    name
    email
  }
}
```

E-mail duplicado retorna `CONFLICT`. Credenciais inválidas retornam `BAD_USER_INPUT`. Token ausente, malformado ou expirado em operação protegida retorna `UNAUTHENTICATED`.

## Categorias

Todas as operações de categoria exigem `Authorization: Bearer <token>` e ficam restritas ao usuário autenticado.

```graphql
mutation {
  createCategory(data: { name: "Alimentação", icon: "utensils", color: "#EA580C" }) {
    id
    name
    itemsCount
  }
}
```

```graphql
query {
  listCategories {
    id
    name
    description
    icon
    color
    itemsCount
  }
}
```

Nome duplicado no mesmo usuário retorna `CONFLICT`. Categoria de outro usuário retorna `NOT_FOUND`. Excluir categoria com transações vinculadas retorna `CONFLICT`. A cor precisa ser um dos tons base do Style Guide: `#2563EB`, `#9333EA`, `#DB2777`, `#DC2626`, `#EA580C`, `#CA8A04` ou `#16A34A`.

## Transações

Todas as operações de transação exigem `Authorization: Bearer <token>`. `amount` trafega em centavos e precisa ser maior que zero. O `type` é `INCOME` ou `EXPENSE`. A categoria precisa pertencer ao mesmo usuário.

```graphql
mutation {
  createTransaction(data: {
    description: "Salário"
    amount: 500000
    type: INCOME
    date: "2026-12-05T12:00:00.000Z"
    categoryId: "CATEGORY_ID"
  }) {
    id
    description
    amount
    type
    category {
      id
      name
    }
  }
}
```

```graphql
query {
  listTransactions(
    filters: { search: "mercado", type: EXPENSE, period: { month: 12, year: 2026 } }
    limit: 10
    offset: 0
  ) {
    total
    items {
      id
      description
      amount
      type
      date
    }
  }
}
```

```graphql
query {
  dashboard {
    balance
    monthIncome
    monthExpense
    recentTransactions {
      id
      description
      amount
      type
    }
    categorySummaries {
      itemsCount
      total
      category {
        id
        name
      }
    }
  }
}
```

`listTransactions` ordena por data decrescente e devolve `items` + `total`. Página além do total retorna `items` vazio. Transação ou categoria de outro usuário retorna `NOT_FOUND`. A busca em `search` ignora maiúsculas e minúsculas. O filtro `period` por mês/ano e o mês corrente do dashboard usam o fuso `America/Sao_Paulo`. No dashboard, `categorySummaries.total` soma receitas como valor positivo e despesas como valor negativo.

## Perfil

`updateProfile` altera só o nome do usuário autenticado. O e-mail não pode ser alterado.

```graphql
mutation {
  updateProfile(data: { name: "Ana Souza" }) {
    id
    name
    email
  }
}
```

Nome vazio retorna `BAD_USER_INPUT`.

## Banco de dados

A migration inicial cria `prisma/dev.db` com:

- `User` 1-N `Category` e `User` 1-N `Transaction`, com exclusão em cascata
- `Category` 1-N `Transaction`, com exclusão bloqueada enquanto houver transações
- nome de categoria único por usuário
- índices em `userId`, `categoryId` e `(userId, date)`

`npx prisma migrate dev` aplica as migrations e gera o Prisma Client. O arquivo `dev.db` não entra no Git.

Não há seed nesta fase.

## Variáveis de ambiente

```env
JWT_SECRET=
DATABASE_URL="file:./dev.db"
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

`JWT_SECRET` e `DATABASE_URL` são obrigatórias. `PORT` e `CORS_ORIGIN` também são lidas pelo servidor.

## Scripts

- `npm run dev` — sobe a API em modo watch
- `npm run build` — compila o TypeScript
- `npm run start` — executa o build já gerado em `dist/`
- `npm run generate` — gera o Prisma Client
- `npm run migrate` — aplica migrations do Prisma
