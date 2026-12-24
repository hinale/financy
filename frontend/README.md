# Financy — Front-end

Aplicação React para gerenciar transações e categorias.

## Stack

- TypeScript, React 19 e Vite
- Tailwind CSS 4 (tokens do Style Guide do Figma em `src/index.css`)
- Apollo Client para GraphQL
- React Router, React Hook Form + Zod, Zustand, Sonner e Radix UI

## Como rodar

```bash
cp .env.example .env
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`. Suba o back-end antes para que a conexão com a API funcione.

Variável esperada em `.env`:

```env
VITE_BACKEND_URL=http://localhost:4000/graphql
```

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checagem de tipos e build de produção |
| `npm run typecheck` | Checagem de tipos |
| `npm run preview` | Serve o build de produção |

## Estrutura

```text
src/
├── components/
│   ├── brand/     # Logo
│   ├── layout/    # Header
│   └── ui/        # Componentes base do Style Guide
├── errors/        # Classes de erro específicas
├── graphql/       # Queries e mutations tipadas
├── lib/           # Apollo Client e utilitários
├── pages/         # Páginas (Style Guide provisório em /)
└── theme/         # Cores de categoria
```

A página inicial mostra provisoriamente o Style Guide, com o status da conexão com a API (query `health`). As telas reais entram nas fases seguintes.
