# Backend — Task Management API

API RESTful para gerenciamento de tarefas, construída com **ASP.NET Core 10 Web API**, **JWT Authentication**, **BCrypt** e **ADO.NET puro** (PostgreSQL via Npgsql).

---

## 🏗️ Arquitetura

```
Request → Controller → Service → Repository → Database
                ↕
              DTOs
```

Camadas com responsabilidades bem definidas, sem ORM (Entity Framework, Dapper), sem CQRS, sem MediatR.

| Camada | Responsabilidade |
|---|---|
| **Controller** | Fino, só orquestra — recebe request, chama service, retorna response |
| **Service** | Regras de negócio, validações, autorização |
| **Repository** | Acesso ao banco via ADO.NET puro (Npgsql) |
| **Models** | Entidades do domínio |
| **DTOs** | Objetos de transferência (Request/Response) |
| **Middleware** | Tratamento global de erros |
| **Auth** | Geração e validação de JWT |

---

## 📁 Estrutura de Pastas

```
backend/
├── Controllers/       ← Endpoints HTTP
├── Services/          ← Regras de negócio
├── Repositories/      ← ADO.NET puro
├── Models/            ← Entidades
├── DTOs/              ← Request/Response
├── Middleware/         ← Exception handling global
├── Auth/              ← JWT Service
├── Database/          ← Script SQL (init.sql)
└── Tests/             ← Testes unitários xUnit
```

---

## 🚀 Como Executar

### Pré-requisitos

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [PostgreSQL 16](https://www.postgresql.org/download/) — ou utilize o Docker Compose na raiz do projeto

### Passo a passo

#### 1. Banco de dados (PostgreSQL)

**Opção A — Docker Compose (recomendado):**

```bash
# Na raiz do projeto
docker compose up -d
```

O container `taskmanager-pg` será criado com banco `taskmanager`, usuário `postgres`, senha `postgres`.  
O script `Database/init.sql` é executado automaticamente na inicialização.

**Opção B — PostgreSQL manual:**

```bash
psql -U postgres -c "CREATE DATABASE taskmanager;"
psql -U postgres -d taskmanager -f Database/init.sql
```

#### 2. Execute a API

```bash
cd backend
dotnet run
```

A API estará disponível em `http://localhost:5274`.

---

## 📋 Endpoints

### Autenticação

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Cadastro de usuário |
| POST | `/api/auth/login` | ❌ | Login, retorna JWT |
| GET | `/api/auth/me` | ✅ | Dados do usuário autenticado |

### Tarefas (todos os endpoints exigem `Authorization: Bearer <token>`)

| Método | Endpoint | Descrição |
|---|---|---|
| GET | `/api/tasks` | Lista tarefas do usuário logado |
| GET | `/api/tasks/{id}` | Busca tarefa por ID |
| POST | `/api/tasks` | Cria nova tarefa |
| PUT | `/api/tasks/{id}` | Atualiza tarefa |
| DELETE | `/api/tasks/{id}` | Remove tarefa |

### Exemplo de requisição

```bash
# Login
curl -X POST http://localhost:5274/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "demo@email.com", "password": "123456"}'

# Criar tarefa (com token)
curl -X POST http://localhost:5274/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <seu_token>" \
  -d '{"title": "Minha tarefa", "dueDate": "2026-12-31"}'
```

> **PowerShell:** substitua `curl` por `Invoke-RestMethod`.

---

## 🧪 Testes

Os testes estão em um projeto separado (`Tests/Backend.Tests.csproj`):

```bash
cd backend/Tests
dotnet test
```

Cobertura atual: validações de serviços (AuthService, TaskService).

---

## 🛠️ Tecnologias

| Tecnologia | Versão |
|---|---|
| .NET | 10.0 |
| ASP.NET Core | 10.0 |
| Npgsql (ADO.NET) | 10.0 |
| JWT Bearer | 10.0 |
| BCrypt.Net-Next | 4.2.0 |
| xUnit | 2.9.3 |

---

## 🔐 Segurança

- Senhas armazenadas com **BCrypt** (hash + salt)
- Autenticação via **JWT** (validade de 8 horas)
- **Queries parametrizadas** (sem concatenação de strings SQL)
- **Filtro por `user_id`** em todas as operações de tarefa — o usuário só acessa as próprias tarefas
- Middleware global de tratamento de erros (não expõe detalhes internos)

---

## 📄 Licença

Projeto de estudo para fins de apresentação técnica — Ballastlane.
