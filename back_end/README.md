# Back-end — Sistema de Gestao de Livros Didaticos (TCC IFBA)

API REST em Node.js + Express, com Sequelize/MySQL, responsavel pela camada
de negocio e acesso a dados do sistema de controle de distribuicao e
devolucao de livros didaticos. O front-end (Angular) e um projeto separado
que consome esta API.

## Stack

- Node.js + Express 5
- Sequelize + mysql2 (MySQL)
- JWT (jsonwebtoken) + bcryptjs para autenticacao
- express-validator para validacao de entrada
- csv-stringify e pdfkit para geracao de relatorios (CSV/PDF)
- helmet, cors, morgan

## Requisitos

- Node.js 18+
- MySQL 8+ em execucao (local ou remoto)

## Instalacao

```bash
cd back_end
npm install
```

## Configuracao

1. Copie o arquivo de exemplo de variaveis de ambiente:

   ```bash
   cp .env.example .env
   ```

   No Windows (PowerShell): `Copy-Item .env.example .env`

2. Edite `.env` com as credenciais do seu MySQL e um `JWT_SECRET` forte.

3. Crie o banco e as tabelas. Ha duas formas equivalentes:

   **Opcao A — script SQL pronto** (`database/schema.sql`), util para criar
   o banco manualmente ou inspecionar o schema:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

   **Opcao B — deixar o Sequelize criar automaticamente**: crie so o banco
   vazio e deixe o `sequelize.sync()` gerar as tabelas na primeira execucao
   do servidor:

   ```sql
   CREATE DATABASE livros_didaticos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

   O nome do banco deve bater com `DB_NAME` do `.env` (padrao:
   `livros_didaticos`).

## Populando dados de exemplo (seed)

Cria um usuario `admin` e um `servidor`, alem de turmas, alunos, livros e
exemplares de demonstracao:

```bash
npm run seed
```

Credenciais padrao (podem ser customizadas no `.env`):

- admin: `admin@ifba.edu.br` / `admin123`
- servidor: `servidor@ifba.edu.br` / `servidor123`

## Executando

Desenvolvimento (com reinicio automatico via nodemon):

```bash
npm run dev
```

Producao:

```bash
npm start
```

O servidor sobe por padrao em `http://localhost:3000` (configuravel via
`PORT`). A API fica disponivel sob o prefixo `/api` (ex.:
`http://localhost:3000/api/auth/login`), e ha um endpoint de verificacao de
saude em `GET /health`.

## CORS

Por padrao, a API aceita requisicoes originadas de `http://localhost:4200`
(porta padrao do Angular CLI em desenvolvimento). Ajuste `CORS_ORIGIN` no
`.env` (aceita multiplas origens separadas por virgula) conforme necessario.

## Estrutura de pastas

```
back_end/
  server.js                # ponto de entrada: conecta ao banco e sobe o Express
  src/
    app.js                 # configuracao do Express (middlewares, rotas, erros)
    config/
      database.js           # instancia do Sequelize (le variaveis de ambiente)
    models/                 # um arquivo por entidade + associacoes (index.js)
    controllers/            # logica de cada endpoint (fino, delega regras aos services)
    services/               # regras de negocio mais complexas (kit, devolucao, relatorios)
    routes/                 # definicao das rotas Express + validacao de entrada
    middlewares/            # autenticacao JWT, autorizacao por perfil, tratamento de erros
    utils/                  # ApiError, asyncHandler
    seed.js                 # script de populacao inicial do banco
  .env.example
  package.json
```

## Autenticacao e perfis

Todas as rotas (exceto `POST /api/auth/login`) exigem um header
`Authorization: Bearer <token>` obtido no login. Existem dois perfis:

- `admin`: acesso total, incluindo cadastro de usuarios e exclusao de
  livros/turmas/exemplares/distribuicoes.
- `servidor`: pode operar distribuicao, devolucao e cadastro de
  livro/turma/aluno, alem de consultar relatorios; nao pode excluir
  livros/turmas/exemplares nem cadastrar novos usuarios.

## Formato de respostas

- Listagens: `{ "data": [...], "total": N }`
- Erros: `{ "error": "mensagem" }` com o status HTTP apropriado
  (400/401/403/404/409/500), tratados de forma centralizada em
  `src/middlewares/errorHandler.js`.

## Seguranca

- Senhas armazenadas com hash (`bcryptjs`), nunca em texto puro.
- Autenticacao via JWT assinado com `JWT_SECRET`.
- Todo acesso ao banco é feito via Sequelize com queries parametrizadas,
  o que evita injecao de SQL.
- `helmet` aplica cabecalhos HTTP de seguranca padrao.
