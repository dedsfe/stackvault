# StackVault

Biblioteca pessoal de ferramentas, sites e software com extração automática de metadados e fila local para gerar `DESIGN.md`.

## Web app

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Supabase

1. Crie um projeto no Supabase.
2. Rode o SQL de [`supabase/schema.sql`](./supabase/schema.sql) no SQL editor.
3. Copie as variáveis para `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

O arquivo `src/lib/supabase/server.ts` também aceita `SUPABASE_SERVICE_ROLE_KEY` para rotas e automações server-side.

## Fluxo do app

1. Adicione uma tool no dashboard.
2. O app extrai `title`, `description`, `image_url`, `favicon_url` e `canonical_url`.
3. Abra a tool.
4. Clique em `Generate DESIGN.md`.
5. O app cria um job em `ai_jobs`.
6. O agente local processa o job.
7. O markdown gerado volta para o Supabase e aparece na ficha da tool.

## Agent local

O agente fica em [`agent/`](./agent/).

```bash
cd agent
npm install
npm run dev
```

Copie [`agent/.env.example`](./agent/.env.example) para `.env` e preencha:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
STACKVAULT_AGENT_WORKDIR=~/StackVault/jobs
CODEX_COMMAND=codex exec
POLL_INTERVAL_MS=5000
```

## MCP local

O arquivo [`.mcp.json`](./.mcp.json) registra dois servidores:

- `stackvault`: MCP stdio local do projeto.
- `supabase`: MCP remoto do Supabase.

O servidor `stackvault` fica em [`agent/src/mcp.ts`](./agent/src/mcp.ts) e expoe tools para listar, buscar, criar tools e criar jobs de `DESIGN.md`.

Para rodar manualmente:

```bash
cd agent
npm run build
npm run mcp
```

## Comandos de validação

```bash
npm run lint
npm run build
cd agent
npm run typecheck
```

## Observações

- Não exponha `SUPABASE_SERVICE_ROLE_KEY` no frontend.
- O app continua funcionando se o agente estiver offline; o job apenas fica em `pending`.
- O agente usa o Codex CLI local instalado no Mac.
