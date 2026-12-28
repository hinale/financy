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

## Rotas

| Rota | Tela | Acesso |
| --- | --- | --- |
| `/` | Login sem sessão; dashboard com sessão | pública / autenticada |
| `/cadastro` | Criar conta | pública (com sessão, volta para `/`) |
| `/transacoes` | Transações | autenticada |
| `/categorias` | Categorias | autenticada |
| `/perfil` | Perfil e sair da conta | autenticada |
| `/style-guide` | Style Guide com status da API | só em desenvolvimento |

Rotas autenticadas sem sessão redirecionam para `/`.

## Sessão

- A store `src/stores/auth.ts` (Zustand + persist) guarda token e usuário.
- Com "Lembrar-me" marcado, a sessão fica no `localStorage` e sobrevive ao fechar o navegador. Desmarcado, fica no `sessionStorage` e sobrevive ao refresh da aba.
- O Apollo Client envia `Authorization: Bearer <token>` em toda request.
- Ao abrir a área autenticada, a query `me` revalida a sessão. Resposta `UNAUTHENTICATED` (token expirado ou inválido) encerra a sessão e volta para o login.
- Sair da conta limpa a store, o storage e o cache do Apollo.

## Estrutura

```text
src/
├── components/
│   ├── brand/     # Logo
│   ├── layout/    # Header e layouts (autenticação e área logada)
│   └── ui/        # Componentes base do Style Guide
├── errors/        # Classes de erro específicas
├── graphql/       # Fragments, queries e mutations tipadas
├── hooks/         # Hooks compartilhados
├── lib/           # Apollo Client, sessão e utilitários
├── pages/         # Páginas por rota
├── routes/        # Guardas de rota e carregamento lazy das páginas
├── stores/        # Stores Zustand
└── theme/         # Cores de categoria
```
