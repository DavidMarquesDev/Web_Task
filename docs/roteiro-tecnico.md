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
/backend
├── Controllers/        ← Endpoints HTTP, sem lógica de negócio
├── Services/           ← Regras de negócio e validações
├── Repositories/       ← Acesso ao banco via ADO.NET puro
├── Models/             ← Entidades do domínio
├── DTOs/               ← Objetos de transferência (Request/Response)
├── Middleware/         ← Tratamento global de erros
├── Auth/               ← JWT: geração e validação de token
├── Database/           ← Scripts SQL organizados
└── Tests/              ← Testes unitários por camada

/frontend
├── core/               ← Guards, interceptors, serviços singleton
├── shared/             ← Componentes reutilizáveis
├── features/
│   ├── auth/           ← Login e cadastro
│   └── tasks/          ← CRUD de tarefas
└── layout/             ← Shell, navbar, estrutura visual

/docs
├── business-rules.md
├── architecture.md
├── clean-code-guidelines.md
├── implementation-phases.md
├── api-flow.md
├── decisions.md
└── future-improvements.md
```

---

## 4. Modelagem de Dados

### Tabela `users`
| Campo | Tipo | Notas |
|---|---|---|
| id | UUID / INT PK | Identificador único |
| name | VARCHAR(100) | Nome do usuário |
| email | VARCHAR(150) | Único, usado no login |
| password_hash | VARCHAR(255) | BCrypt hash |
| created_at | DATETIME | Auditoria |

### Tabela `tasks`
| Campo | Tipo | Notas |
|---|---|---|
| id | UUID / INT PK | Identificador único |
| user_id | FK → users.id | Dono da tarefa |
| title | VARCHAR(200) | Obrigatório |
| description | TEXT | Opcional |
| status | VARCHAR(20) | pending / in_progress / done |
| due_date | DATE | Data de vencimento |
| created_at | DATETIME | Auditoria |
| updated_at | DATETIME | Auditoria |

**Regra:** `user_id` sempre aplicado como filtro — usuário nunca acessa tarefa de outro.

---

## 5. Backend — Implementação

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
    // ... executa com SqlCommand parametrizado
}
```

---

## 6. Frontend — Angular

### Stack
- Angular (latest), Standalone Components, Reactive Forms
- Sem NgRx — estado local nos componentes, serviços para dados

### Fluxo de autenticação
```
Login Form → AuthService.login() → HTTP POST /api/auth/login
→ Salva token (localStorage) → Redireciona para /tasks
```

### Estrutura de componentes
- `AuthGuard` — bloqueia rotas sem token
- `JwtInterceptor` — injeta `Authorization: Bearer <token>` em toda requisição
- `TaskListComponent` — tabela com ações inline
- `TaskFormComponent` — formulário reativo de criação/edição

### UX
- Loading states nas requisições
- Mensagens de erro amigáveis
- Layout responsivo simples (sem dependência de UI library pesada)

---

## 7. Testes

### O que testar (sem buscar cobertura artificial)

| Camada | O que testar |
|---|---|
| Service | Validações, regras de negócio, isolado do banco |
| Repository | Integração com banco (opcional, em memória) |
| Controller | Respostas HTTP, códigos de status, autenticação |
| Auth | Hash de senha, geração e validação de JWT |

### Exemplo de teste de service
```csharp
[Fact]
public async Task CreateTask_WithEmptyTitle_ShouldThrowValidationException()
{
    var request = new CreateTaskRequest { Title = "" };
    await Assert.ThrowsAsync<ValidationException>(
        () => _taskService.CreateAsync(userId: 1, request));
}
```

**Abordagem TDD:** escrever o teste antes da implementação, especialmente para validações e regras de negócio.

---

## 8. Fases de Implementação

### Fase 1 — Setup e Autenticação
- Criar projeto .NET 8 Web API
- Configurar conexão com banco (ADO.NET)
- Scripts SQL: criação das tabelas
- Implementar registro e login com JWT
- Middleware de tratamento de erros

### Fase 2 — CRUD de Tarefas
- Repository com SQL parametrizado
- Service com validações
- Endpoints da Tasks API
- Testes unitários das camadas

### Fase 3 — Frontend Angular
- Setup do projeto Angular
- Autenticação (login/register) com guard e interceptor
- CRUD de tarefas integrado à API
- Layout responsivo

### Fase 4 — Refinamento e Documentação
- Seed de dados para demonstração
- Testes finais (backend + frontend)
- Documentação completa na pasta `/docs`
- README com instruções de setup

---

## 9. GenAI — Uso e Avaliação Crítica

### Prompt utilizado (exemplo Claude Code / Cursor)
```
Você é um arquiteto de software sênior especializado em .NET 8 e Angular.
Implemente um Task Management System com:
- ASP.NET Core Web API
- ADO.NET puro (sem EF, Dapper ou MediatR)
- JWT Authentication com BCrypt para senha
- PostgreSQL com SQL parametrizado
- Angular com Standalone Components e Reactive Forms

Estrutura esperada:
[Controllers / Services / Repositories / DTOs / Auth / Middleware]

Requisitos:
- Controllers finos, regras no Service, Repository só persiste
- Usuário só acessa suas próprias tarefas (filtro por user_id)
- Sem overengineering: sem CQRS, sem Event Sourcing, sem padrões desnecessários
- Tratamento de erros com middleware global
- Testes unitários relevantes por camada
```

### Como validei e corrigi o output da IA

| Ponto | Observação |
|---|---|
| **Validação do output** | Revisei cada arquivo gerado antes de adicionar ao projeto |
| **Correções comuns** | IA tende a adicionar interfaces desnecessárias e abstrações prematuras — removi |
| **Edge cases** | Verifiquei autorização: service sempre filtra por `userId` extraído do token |
| **Segurança** | Confirmei uso de queries parametrizadas (sem concatenação de string) |
| **Testes** | IA gerou testes superficiais — reescrevi com cenários de falha reais |

---

## 10. Documentação — `/docs`

| Arquivo | Conteúdo |
|---|---|
| `business-rules.md` | Regras de negócio, permissões, validações por endpoint |
| `architecture.md` | Estrutura, responsabilidades, fluxo da aplicação |
| `clean-code-guidelines.md` | Padrões, convenções, princípios adotados |
| `implementation-phases.md` | Plano de implantação por fases |
| `api-flow.md` | Fluxo request → response com exemplos |
| `decisions.md` | Por que certas decisões foram tomadas e o que foi evitado |
| `future-improvements.md` | Melhorias pragmáticas: paginação, refresh token, cache, observabilidade |

---

## 11. Melhorias Futuras (pragmáticas)

- **Paginação** na listagem de tarefas
- **Refresh token** para melhorar UX de sessão
- **Cache simples** em memória para dados de usuário
- **Observabilidade básica**: logs estruturados com Serilog
- **Soft delete** em vez de remoção física
- **Filtros e ordenação** na listagem de tarefas
- **Rate limiting** nos endpoints de auth

> Sem sugestões desproporcionais: sem microservices, Kubernetes, event bus ou arquitetura distribuída.

---

## 12. Dados de Demonstração (Seed)

```sql
-- Usuário demo
INSERT INTO users (name, email, password_hash)
VALUES ('Demo User', 'demo@taskapp.com', '<bcrypt_hash_de_password123>');

-- Tarefas demo
INSERT INTO tasks (user_id, title, description, status, due_date) VALUES
(1, 'Setup project', 'Initialize .NET and Angular projects', 'done', '2025-05-01'),
(1, 'Implement auth', 'JWT login and register endpoints', 'in_progress', '2025-05-10'),
(1, 'Build frontend', 'Angular CRUD with reactive forms', 'pending', '2025-05-20');
```

**Credenciais de demo:**
- Email: `demo@taskapp.com`
- Senha: `password123`

---

*Documento gerado como roteiro de apresentação para o Technical Interview Exercise — Ballastlane.*
