# Gestão de Livros Didáticos — Front-end

Front-end do sistema de gestão de livros didáticos desenvolvido como Trabalho de Conclusão de
Curso do curso técnico integrado do IFBA — Campus Vitória da Conquista. A aplicação cobre o ciclo
completo de distribuição e devolução de livros didáticos: cadastro de livros e exemplares, turmas,
alunos, distribuição individual e em lote (kit por turma), devolução com registro de estado físico,
dashboard com indicadores e relatórios exportáveis em PDF/CSV.

## Stack

- [Angular 20](https://angular.dev) com componentes standalone (sem NgModules)
- [Angular Material](https://material.angular.io) para os componentes de UI
- Angular Router com lazy loading por feature
- Reactive Forms para todos os formulários
- HttpClient com interceptor funcional para anexar o JWT e tratar respostas 401

## Pré-requisitos

- Node.js 20.19+ (compatível com Angular CLI 20.x)
- npm 10+

## Instalação

```bash
npm install
```

## Configuração da API

A URL base da API é definida nos arquivos de ambiente em `src/environments/`:

- `environment.ts` — usado no build de produção (`ng build`)
- `environment.development.ts` — usado no `ng serve` (modo desenvolvimento)

Por padrão, ambos apontam para `http://localhost:3000/api`, onde o back-end (Node/Express/MySQL)
deve estar disponível. Caso o back-end rode em outro endereço, edite o campo `apiUrl` no arquivo
de ambiente correspondente:

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

## Executando em desenvolvimento

```bash
ng serve
```

A aplicação fica disponível em `http://localhost:4200`. Ela espera que o back-end da API esteja
rodando (por padrão em `http://localhost:3000`); sem ele, as telas de listagem/login exibirão
mensagens de erro amigáveis (via snackbar), mas a interface continua navegável.

## Build de produção

```bash
ng build
```

Os artefatos de build são gerados em `dist/front_end/`.

## Estrutura de pastas

```
src/app/
├── core/                     # serviços singleton, guards, interceptor e modelos
│   ├── guards/                (auth.guard, role.guard)
│   ├── interceptors/          (auth.interceptor — anexa JWT e trata 401)
│   ├── models/                 interfaces TypeScript das entidades do contrato de API
│   └── services/               um serviço HTTP por entidade (Turma, Aluno, Livro, Exemplar,
│                                Distribuição, Devolução, Dashboard, Relatório) + AuthService
├── shared/                   # componentes e utilitários reutilizáveis
│   ├── components/             layout (sidenav + topbar), confirm-dialog
│   ├── services/                notification.service (snackbars), dialog.service (confirmações)
│   └── utils/                   download.util (download de blobs de relatórios)
└── features/                 # um módulo por área de negócio, cada um lazy-loaded
    ├── auth/                   login, cadastro de usuário (somente admin)
    ├── dashboard/               indicadores do acervo
    ├── livros/                  acervo, cadastro de livro, gestão de exemplares
    ├── turmas/                  cadastro e listagem de turmas
    ├── alunos/                  cadastro e listagem de alunos
    ├── distribuicoes/          distribuição individual e em lote (kit por turma)
    ├── devolucoes/              registro e listagem de devoluções
    └── relatorios/              geração e download de relatórios (PDF/CSV)
```

## Perfis de usuário

- **admin**: acesso completo, incluindo cadastro de novos usuários e exclusão de livros,
  turmas e exemplares.
- **servidor**: pode operar distribuições, devoluções e cadastros de livro/turma/aluno, além de
  consultar relatórios — sem acesso a exclusões nem ao cadastro de usuários.

O controle de acesso é aplicado tanto na navegação (itens de menu ocultos) quanto nas rotas
(`AuthGuard` para autenticação, `adminGuard` para rotas restritas ao perfil administrador).
