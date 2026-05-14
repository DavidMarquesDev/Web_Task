# Web Task — Task Management System

> **Ballastlane** | Technical Interview Exercise — Fullstack .NET + Angular

Sistema web para gerenciamento de tarefas com autenticação JWT, onde cada usuário gerencia exclusivamente suas próprias tarefas.

---

## 📋 Visão Geral

```
┌─────────────────────────────────────────────────────────┐
│                    Task Management System                │
├──────────────────────┬──────────────────────────────────┤
│    Frontend (Angular) │      Backend (ASP.NET Core)      │
│                      │                                  │
│  ┌──────────────┐    │  ┌──────────┐  ┌──────────────┐  │
│  │  Login Form   │    │  │ Auth     │  │ PostgreSQL   │  │
│  │  Task List    │───→│  │ Controllers│→│ Database     │  │
│  │  Task Form    │    │  │ Services │  │              │  │
│  └──────────────┘    │  │ Repos.   │  └──────────────┘  │
│                      │  └──────────┘                    │
└──────────────────────┴──────────────────────────────────┘
```

### Funcionalidades

- ✅ Cadastro e autenticação de usuários (JWT + BCrypt)
- ✅ CRUD completo de tarefas
- ✅ Isolamento de dados por usuário
- ✅ Interface responsiva com Angular SSR
- ✅ Tratamento global de erros
- ✅ Testes unitários (xUnit)

---

## 🚀 Quick Start (Desenvolvimento)

### 1. Suba o PostgreSQL com Docker Compose (recomendado)

```bash
docker compose up -d
```

Isso inicializa o PostgreSQL 16 e executa automaticamente o script `Database/init.sql` (criação das tabelas).

> Alternativa: instale PostgreSQL manualmente e execute `psql -U postgres -d taskmanager -f backend/Database/init.sql`.

### 2. Backend

```bash
cd backend
dotnet run
```

A API roda em `http://localhost:5274`.

> 📖 [Documentação completa do Backend](./backend/README.md)

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

O frontend roda em `http://localhost:4200`.  
Toda requisição `/api/*` é redirecionada para `http://localhost:5274` via proxy configurado em `proxy.conf.json`.

> 📖 [Documentação completa do Frontend](./frontend/README.md)

---

## 📂 Estrutura do Projeto

```
/
├── backend/              ← ASP.NET Core 10 Web API
│   ├── Controllers/      ← Endpoints HTTP
│   ├── Services/         ← Regras de negócio
│   ├── Repositories/     ← ADO.NET puro (Npgsql)
│   ├── Models/           ← Entidades
│   ├── DTOs/             ← Request/Response
│   ├── Middleware/        ← Exception handling global
│   ├── Auth/             ← JWT Service
│   ├── Database/         ← Script SQL (init.sql)
│   └── Tests/            ← xUnit
│
├── frontend/             ← Angular 21 (Standalone, SSR)
│   ├── src/app/
│   │   ├── core/         ← Guards, interceptors, serviços
│   │   ├── features/     ← Login, Register, TaskList, TaskForm
│   │   └── layout/       ← Navbar
│   ├── proxy.conf.json   ← Proxy p/ API (localhost:5274)
│   └── package.json
│
├── docker-compose.yml    ← PostgreSQL 16 com init.sql automático
├── docs/                 ← Documentação do projeto
│   └── roteiro-tecnico.md
└── README.md             ← Este arquivo
```

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| **Backend** | ASP.NET Core 10 Web API |
| **Database** | PostgreSQL 16 + ADO.NET (Npgsql) |
| **Autenticação** | JWT + BCrypt |
| **Frontend** | Angular 21 (Standalone, SSR, Reactive Forms) |
| **Testes** | xUnit |
| **Docker** | PostgreSQL 16 Alpine |
| **Versionamento** | Git + GitHub |

---

## 🔐 Credenciais de Demo

Para testar, cadastre um novo usuário pela tela de registro (`/register`) e faça login.

---

## 📖 Documentação Adicional

| Documento | Descrição |
|---|---|
| [`docs/roteiro-tecnico.md`](./docs/roteiro-tecnico.md) | Roteiro técnico completo do projeto |
| [`backend/README.md`](./backend/README.md) | Documentação do backend (endpoints, setup, testes) |
| [`frontend/README.md`](./frontend/README.md) | Documentação do frontend (componentes, rotas, setup) |

---

## ✅ Próximos Passos (Melhorias Futuras)

- [ ] Paginação na listagem de tarefas
- [ ] Refresh token para melhor UX de sessão
- [ ] Cache simples em memória
- [ ] Logs estruturados com Serilog
- [ ] Soft delete em vez de remoção física
- [ ] Filtros e ordenação na listagem
- [ ] Rate limiting nos endpoints de auth

---

## 📄 Licença

Projeto de estudo — Ballastlane Technical Interview Exercise.
