# Financy

Aplicação fullstack de gerenciamento de finanças pessoais. Cada usuário cria uma conta, autentica e gerencia apenas as próprias transações e categorias.

Este repositório é a entrega do desafio da Pós Tech Developer 360 (Rocketseat).

Layout de referência: [Financy (Community) no Figma](https://www.figma.com/design/yzflOK7TebOlXEP2YVWq3j/Financy--Community-?node-id=0-1)

## Stack obrigatória

**Back-end**

- TypeScript
- GraphQL
- Prisma
- SQLite

**Front-end**

- TypeScript
- React
- Vite (sem framework)
- GraphQL

## Pré-requisitos

- Node.js 20 ou superior
- npm

## Estrutura

```text
financy/
├── backend/     # API GraphQL
├── frontend/    # Aplicação React
└── README.md
```

A correção espera as pastas `backend/` e `frontend/` na raiz.

## Como rodar localmente

Use dois terminais. Suba o back-end antes do front-end.

No Windows PowerShell, troque `cp` por `Copy-Item`.

### Back-end

```bash
cd backend
cp .env.example .env
```

Preencha `JWT_SECRET` em `backend/.env` antes de iniciar o servidor. Qualquer texto local serve, por exemplo `financy-local-dev-secret`. As demais variáveis já vêm com valores de desenvolvimento no `.env.example`.

```bash
npm install
npx prisma migrate dev
npm run generate
npm run dev
```

A API GraphQL fica disponível em `http://localhost:4000/graphql`.

Variáveis esperadas em `backend/.env`:

```env
JWT_SECRET=financy-local-dev-secret
DATABASE_URL="file:./dev.db"
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

### Front-end

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`.

Variável esperada em `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000/graphql
```

Detalhes de cada lado estão em `backend/README.md` e `frontend/README.md`.
