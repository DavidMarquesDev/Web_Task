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
- ✅ Interface responsiva
- ✅ Tratamento global de erros
- ✅ Testes unitários

---

## 🏗️ Arquitetura

**Backend** — Camadas simples sem overengineering:

```
Request → Controller → Service → Repository → Database
```

**Frontend** — Standalone Components com SSR:

```
Component → Service (HttpClient) → API Backend
```

Princípios adotados:
- Separação de responsabilidades
- SOLID quando faz sentido
- Clean Code pragmático
- **Sem** Entity Framework, Dapper, MediatR, CQRS, Event Sourcing ou Microservices

---

## 🚀 Quick Start

### 1. Backend

```bash
# Acesse a pasta do backend
cd backend

# Execute o script SQL para criar as tabelas
# (requer PostgreSQL rodando)
psql -U postgres -d taskmanager -f Database/init.sql

# Configure a connection string em appsettings.json
# Execute a API
dotnet run
```

> 📖 [Documentação completa do Backend](./backend/README.md)

### 2. Frontend

```bash
# Acesse a pasta do frontend
cd frontend

# Instale as dependências
npm install

# Execute em modo desenvolvimento
npm start
```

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
│   ├── Middleware/        ← Exception handling
│   ├── Auth/             ← JWT
│   ├── Database/         ← Script SQL
│   ├── Tests/            ← xUnit
│   └── README.md         ← Documentação do backend
│
├── frontend/             ← Angular 19
│   ├── core/             ← Guards, interceptors, serviços
│   ├── features/         ← Login, Register, Tasks
│   ├── layout/           ← Navbar
│   └── README.md         ← Documentação do frontend
│
├── docs/                 ← Documentação do projeto
│   └── roteiro-tecnico.md
│
└── README.md             ← Este arquivo
```

---

## 🛠️ Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| **Backend** | ASP.NET Core 10 Web API |
| **Database** | PostgreSQL + ADO.NET (Npgsql) |
| **Autenticação** | JWT + BCrypt |
| **Frontend** | Angular 19 (Standalone, SSR) |
| **Testes** | xUnit |
| **Versionamento** | Git + GitHub |

---

## 🔐 Credenciais de Demo

| Campo | Valor |
|---|---|
| Email | `demo@taskapp.com` |
| Senha | `password123` |

> Execute o script `Database/init.sql` com os dados de seed para testar.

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
