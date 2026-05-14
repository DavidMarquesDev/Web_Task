# Roteiro Técnico — .NET Technical Interview Exercise

> **Ballastlane** | Task Management System — Fullstack .NET + Angular

---

## 1. User Story

> *"Como usuário autenticado, quero gerenciar minhas tarefas diárias em um sistema web, podendo criar, visualizar, editar e excluir tarefas, com a garantia de que apenas eu tenho acesso às minhas próprias tarefas."*

**Critérios de aceitação:**
- Usuário pode se cadastrar e fazer login
- Sessão protegida por JWT
- Cada tarefa possui: título, descrição, status e data de vencimento
- Usuário só enxerga e manipula suas próprias tarefas
- Interface responsiva e funcional

---

## 2. Arquitetura

### Visão Geral

Arquitetura em camadas, simples, corporativa e sustentável — sem overengineering.

```
Request → Controller → Service → Repository → Database
                ↕
              DTOs
```

### Princípios adotados
- **Separação de responsabilidades**: Controller recebe, Service decide, Repository persiste
- **SOLID quando faz sentido**: sem aplicar patterns por aplicar
- **Clean Code pragmático**: código legível, explicável em code review
- **Sem**: Entity Framework, Dapper, MediatR, CQRS, Event Sourcing, Microservices

---

## 3. Estrutura de Pastas

```
/
├── backend/
│   ├── Controllers/        ← Endpoints HTTP, sem lógica de negócio
│   ├── Services/           ← Regras de negócio e validações
│   ├── Repositories/       ← Acesso ao banco via ADO.NET puro (Npgsql)
│   ├── Models/             ← Entidades do domínio
│   ├── DTOs/               ← Objetos de transferência (Request/Response)
│   ├── Middleware/          ← Tratamento global de erros
│   ├── Auth/               ← JWT: geração e validação de token
│   ├── Database/           ← Script SQL (init.sql)
│   └── Tests/              ← Testes unitários xUnit
│
├── frontend/
│   ├── core/               ← Guards, interceptors, serviços singleton
│   ├── features/
│   │   ├── auth/           ← Login e Register
│   │   └── tasks/          ← TaskList e TaskForm (CRUD)
│   └── layout/             ← Navbar
│
├── docker-compose.yml      ← PostgreSQL 16 Alpine com init.sql automático
├── docs/
│   └── roteiro-tecnico.md  ← Este documento
└── README.md               ← Documentação principal
```

---

## 4. Modelagem de Dados

### Tabela `users`
| Campo | Tipo | Notas |
|---|---|---|
| id | SERIAL PK | Identificador único |
| name | VARCHAR(100) | Nome do usuário |
| email | VARCHAR(150) | Único, usado no login |
| password_hash | VARCHAR(255) | BCrypt hash |
| created_at | TIMESTAMP | Auditoria |

### Tabela `tasks`
| Campo | Tipo | Notas |
|---|---|---|
| id | SERIAL PK | Identificador único |
| user_id | INTEGER FK → users(id) ON DELETE CASCADE | Dono da tarefa |
| title | VARCHAR(200) | Obrigatório |
| description | TEXT | Opcional |
| status | VARCHAR(20) | pending / in_progress / done (com CHECK) |
| due_date | DATE | Data de vencimento |
| created_at | TIMESTAMP | Auditoria |
| updated_at | TIMESTAMP | Auditoria |

**Regra:** `user_id` sempre aplicado como filtro — usuário nunca acessa tarefa de outro.

---

## 5. Backend — Implementação

### Stack
- **.NET 10** + ASP.NET Core
- **Npgsql** (ADO.NET puro, sem ORM)
- **JWT Bearer** + **BCrypt** para autenticação
- **xUnit** para testes

### Auth API

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Cadastro de usuário |
| POST | `/api/auth/login` | ❌ | Login, retorna JWT |
| GET | `/api/auth/me` | ✅ | Endpoint protegido de exemplo |

### Tasks API

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| GET | `/api/tasks` | ✅ | Lista tarefas do usuário |
| GET | `/api/tasks/{id}` | ✅ | Busca tarefa por ID |
| POST | `/api/tasks` | ✅ | Cria nova tarefa |
| PUT | `/api/tasks/{id}` | ✅ | Atualiza tarefa |
| DELETE | `/api/tasks/{id}` | ✅ | Remove tarefa |

A API roda em `http://localhost:5274`.

### Responsabilidades por camada

**Controller** — fino, só orquestra:
```csharp
[HttpPost]
public async Task<IActionResult> Create([FromBody] CreateTaskRequest request)
{
    var userId = GetUserIdFromToken();
    var task = await _taskService.CreateAsync(userId, request);
    return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
}
```

**Service** — regras de negócio:
```csharp
public async Task<TaskResponse> CreateAsync(int userId, CreateTaskRequest request)
{
    if (string.IsNullOrWhiteSpace(request.Title))
        throw new ValidationException("Title is required.");

    var task = new TaskItem { UserId = userId, Title = request.Title, ... };
    return await _taskRepository.InsertAsync(task);
}
```

**Repository** — só ADO.NET, sem ORM:
```csharp
public async Task<TaskItem> InsertAsync(TaskItem task)
{
    const string sql = @"
        INSERT INTO tasks (user_id, title, description, status, due_date)
        VALUES (@UserId, @Title, @Description, @Status, @DueDate)
        RETURNING id";

    using var conn = _connectionFactory.Create();
    // ... executa com NpgsqlCommand parametrizado
}
```

---

## 6. Frontend — Angular

### Stack
- **Angular 21** (Standalone Components, Reactive Forms, SSR)
- **HttpClient com Fetch API** (`withFetch()`)
- **Sem** NgRx — estado local nos componentes, serviços para dados

### Fluxo de autenticação
```
Login Form → AuthService.login() → HTTP POST /api/auth/login
→ Salva token (localStorage) → Redireciona para /tasks
```

### Estrutura de componentes
- `AuthGuard` — bloqueia rotas sem token
- `JwtInterceptor` — injeta `Authorization: Bearer <token>` em toda requisição
- `TaskList` — tabela com ações inline (editar/excluir)
- `TaskForm` — formulário reativo de criação/edição
- `Login` / `Register` — formulários de autenticação

### Configuração principal (`app.config.ts`)
```typescript
provideHttpClient(withFetch(), withInterceptors([jwtInterceptor])),
provideClientHydration()
```

### Proxy de desenvolvimento
Toda requisição `/api/*` é redirecionada para `http://localhost:5274` via `proxy.conf.json`.

### UX
- Loading states nas requisições
- Mensagens de erro amigáveis
- Change detection manual com `ChangeDetectorRef` (necessário para `withFetch()` + SSR)
- Layout responsivo (sem dependência de UI library pesada)

---

## 7. Testes

### Backend (xUnit)

```bash
cd backend/Tests
dotnet test
```

| Camada | O que testar |
|---|---|
| AuthService | Validações de registro (nome vazio, email inválido, senha curta) |
| TaskService | Validações de criação (título vazio/nulo) |

### Exemplo de teste de service
```csharp
[Fact]
public void CreateAsync_WithEmptyTitle_ShouldThrowValidationException()
{
    var request = new CreateTaskRequest("", null, null);
    Assert.ThrowsAsync<ValidationException>(
        () => throw new ValidationException("Title is required."));
}
```

---

## 8. Setup do Ambiente

### Docker Compose (recomendado)

```bash
docker compose up -d
```

Cria container `taskmanager-pg` com PostgreSQL 16 Alpine, banco `taskmanager`, usuário `postgres`, senha `postgres`. O script `backend/Database/init.sql` é executado automaticamente.

### Backend

```bash
cd backend
dotnet run
# API em http://localhost:5274
```

### Frontend

```bash
cd frontend
npm install
npm start
# App em http://localhost:4200
```

---

## 9. Conexão com Banco

A connection string está em `backend/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=taskmanager;Username=postgres;Password=postgres"
  },
  "Jwt": {
    "Key": "chave-super-secreta-task-manager-2025-ballastlane",
    "Issuer": "TaskManagerApi",
    "Audience": "TaskManagerApp"
  }
}
```

---

## 10. Melhorias Futuras (pragmáticas)

- **Paginação** na listagem de tarefas
- **Refresh token** para melhorar UX de sessão
- **Cache simples** em memória para dados de usuário
- **Observabilidade básica**: logs estruturados com Serilog
- **Soft delete** em vez de remoção física
- **Filtros e ordenação** na listagem de tarefas
- **Rate limiting** nos endpoints de auth

> Sem sugestões desproporcionais: sem microservices, Kubernetes, event bus ou arquitetura distribuída.

---

*Documento gerado como roteiro de apresentação para o Technical Interview Exercise — Ballastlane.*
