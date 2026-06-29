# StackVault Agent

Agente local em Node.js + TypeScript que observa a fila `ai_jobs`, cria o contexto em disco e chama o Codex CLI para gerar `DESIGN.md`.

## Instalação

```bash
cd agent
npm install
```

## Configuração

Copie `.env.example` para `.env` e preencha:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
STACKVAULT_AGENT_WORKDIR=~/StackVault/jobs
CODEX_COMMAND=codex exec
POLL_INTERVAL_MS=5000
```

## Rodar

```bash
npm run dev
```

## MCP server

O agente tambem expoe um servidor MCP local via stdio:

```bash
npm run build
npm run mcp
```

Ele usa as mesmas variaveis do `agent/.env` e registra as tools:

- `stackvault_list_tools`
- `stackvault_search_tools`
- `stackvault_get_tool`
- `stackvault_create_tool`
- `stackvault_create_design_job`
- `stackvault_list_jobs`

O projeto ja inclui um servidor `stackvault` em `../.mcp.json`, apontando para `dist/mcp.js`. Durante desenvolvimento, use `npm run mcp:dev`.

## Como funciona

1. Busca jobs `pending` do tipo `generate_design_md`.
2. Marca o job como `processing`.
3. Cria `~/StackVault/jobs/{jobId}/`.
4. Escreve `input.json` e `prompt.md`.
5. Executa o Codex CLI configurado em `CODEX_COMMAND`.
6. Lê `DESIGN.md`.
7. Atualiza o job no Supabase com `output_markdown`.
8. Cria um registro em `design_documents`.

## Debug

Se um job falhar, leia `error_message` na tabela `ai_jobs` e inspecione a pasta do job em `STACKVAULT_AGENT_WORKDIR`.

## Ajustando o Codex

Se o seu comando local for diferente, altere `CODEX_COMMAND`. Exemplos:

```env
CODEX_COMMAND=codex exec
CODEX_COMMAND=codex run
```
