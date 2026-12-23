# Financy — Back-end

API GraphQL para autenticação, categorias e transações.

Nesta fase o servidor sobe com TypeScript, Express, Apollo Server, TypeGraphQL, Prisma, SQLite e CORS. O schema ainda expõe só a query de health.

## Pré-requisitos

- Node.js 20 ou superior
- npm

## Como rodar

```bash
cd backend
cp .env.example .env
npm install
npm run generate
npm run dev
```

Preencha `JWT_SECRET` no `.env` antes de subir a API. As demais variáveis já vêm com valores de desenvolvimento no `.env.example`.

A API GraphQL fica disponível em `http://localhost:4000/graphql`.

Query de verificação:

```graphql
query {
  health
}
```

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
