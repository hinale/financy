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

### Back-end

```bash
cd backend
cp .env.example .env
npm install
npm run generate
npm run dev
```

Preencha `JWT_SECRET` em `backend/.env` antes de iniciar o servidor.

A API GraphQL fica disponível em `http://localhost:4000/graphql`.

Variáveis esperadas em `backend/.env`:

```env
JWT_SECRET=
DATABASE_URL="file:./dev.db"
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

### Front-end

O front-end ainda será inicializado nas fases seguintes. Quando existir, o fluxo será:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:5173`.

Variável esperada em `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:4000/graphql
```

Suba o back-end antes do front-end.
