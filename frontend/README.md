# Frontend — Task Management App

Aplicação Angular para gerenciamento de tarefas, construída com **Angular 19**, **Standalone Components**, **Reactive Forms** e **SSR (Server-Side Rendering)**.

---

## 🏗️ Arquitetura

```
/frontend
├── core/               ← Guards, interceptors, serviços singleton
├── shared/             ← Componentes reutilizáveis
├── features/
│   ├── auth/           ← Login e cadastro
│   └── tasks/          ← CRUD de tarefas
└── layout/             ← Navbar, estrutura visual
```

### Princípios

- **Standalone Components** — sem NgModules
- **Estado local** — sem NgRx ou gerenciamento de estado complexo
- **Reactive Forms** — formulários reativos com validação
- **Lazy Loading** — carregamento sob demanda das rotas
- **SSR** — Server-Side Rendering para melhor SEO e performance inicial

---

## 📁 Estrutura de Pastas

```
frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── auth/          ← AuthService, AuthGuard
│   │   │   ├── jwt/           ← JwtInterceptor
│   │   │   └── task/          ← TaskService, modelos
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── login/     ← LoginComponent
│   │   │   │   └── register/  ← RegisterComponent
│   │   │   └── tasks/
│   │   │       ├── task-list/ ← TaskListComponent
│   │   │       └── task-form/ ← TaskFormComponent
│   │   ├── layout/
│   │   │   └── navbar/        ← NavbarComponent
│   │   ├── app.ts             ← Componente raiz
│   │   ├── app.config.ts      ← Configuração da aplicação
│   │   └── app.routes.ts      ← Rotas com lazy loading
│   ├── main.ts
│   ├── index.html
│   └── styles.css
├── angular.json
├── package.json
└── tsconfig.json
```

---

## 🚀 Como Executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18+
- [npm](https://www.npmjs.com/) 9+
- Backend rodando (ver [README do Backend](../backend/README.md))

### Passo a passo

1. **Acesse a pasta do frontend**

```bash
cd Web_Task/frontend
```

2. **Instale as dependências**

```bash
npm install
```

3. **Configure a URL da API**

A aplicação usa um proxy para redirecionar chamadas `/api/*` para o backend. Edite `angular.json` ou crie um arquivo `proxy.conf.json`:

```json
{
  "/api/*": {
    "target": "http://localhost:5000",
    "secure": false
  }
}
```

4. **Execute em modo de desenvolvimento**

```bash
npm start
```

Acesse em `http://localhost:4200`.

---

## 🧭 Rotas

| Rota | Componente | Protegida | Descrição |
|---|---|---|---|
| `/login` | Login | ❌ | Tela de login |
| `/register` | Register | ❌ | Tela de cadastro |
| `/tasks` | TaskList | ✅ | Listagem de tarefas |
| `/tasks/new` | TaskForm | ✅ | Criar nova tarefa |
| `/tasks/:id/edit` | TaskForm | ✅ | Editar tarefa existente |
| `/` | — | ✅ | Redireciona para `/tasks` |

---

## 🔐 Fluxo de Autenticação

```
Login Form → AuthService.login() → POST /api/auth/login
  → Salva token (localStorage) → Redireciona para /tasks
```

- **AuthGuard**: bloqueia rotas não autenticadas, redirecionando para `/login`
- **JwtInterceptor**: injeta automaticamente o header `Authorization: Bearer <token>` em toda requisição HTTP
- **AuthService**: gerencia token no `localStorage`, métodos `login()`, `register()`, `logout()`, `isAuthenticated()`

---

## 🧪 Build de Produção

```bash
npm run build
```

O resultado será gerado em `dist/frontend/`.

Para servir com SSR:

```bash
npm run serve:ssr
```

---

## 🛠️ Tecnologias

| Tecnologia | Versão |
|---|---|
| Angular | 19 |
| TypeScript | ~5 |
| Reactive Forms | nativo |
| Angular SSR | @angular/ssr |
| HttpClient | nativo |

---

## 📄 Licença

Projeto de estudo para fins de apresentação técnica — Ballastlane.
