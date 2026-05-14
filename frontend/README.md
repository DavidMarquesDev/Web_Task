# Frontend — Task Management App

Aplicação Angular para gerenciamento de tarefas, construída com **Angular 21**, **Standalone Components**, **Reactive Forms** e **SSR (Server-Side Rendering)**.

---

## 🏗️ Arquitetura

```
/frontend
├── core/               ← Guards, interceptors, serviços singleton
├── features/
│   ├── auth/           ← Login e cadastro
│   └── tasks/          ← CRUD de tarefas
└── layout/             ← Navbar
```

### Princípios

- **Standalone Components** — sem NgModules
- **Estado local** — sem NgRx ou gerenciamento de estado complexo
- **Reactive Forms** — formulários reativos com validação
- **Lazy Loading** — carregamento sob demanda das rotas
- **SSR** — Server-Side Rendering para melhor SEO e performance inicial
- **HttpClient com Fetch API** (`withFetch()`) — recomendado para SSR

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
│   │   │   │   ├── login/     ← Login
│   │   │   │   └── register/  ← Register
│   │   │   └── tasks/
│   │   │       ├── task-list/ ← TaskList
│   │   │       └── task-form/ ← TaskForm
│   │   ├── layout/
│   │   │   └── navbar/        ← Navbar
│   │   ├── app.ts             ← Componente raiz
│   │   ├── app.config.ts      ← Configuração da aplicação (HttpClient, SSR)
│   │   └── app.routes.ts      ← Rotas com lazy loading
│   ├── main.ts
│   ├── main.server.ts
│   ├── index.html
│   └── styles.css
├── proxy.conf.json       ← Proxy `/api/*` → http://localhost:5274
├── angular.json
├── package.json
└── tsconfig.json
```

---

## 🚀 Como Executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 18+
- [npm](https://www.npmjs.com/) 9+
- Backend rodando em `http://localhost:5274` (ver [README do Backend](../backend/README.md))

### Passo a passo

1. **Instale as dependências**

```bash
cd frontend
npm install
```

2. **Execute em modo de desenvolvimento**

```bash
npm start
```

O Angular dev server integra SSR automaticamente. Acesse em `http://localhost:4200`.

> O proxy já está configurado em `proxy.conf.json` — toda requisição `/api/*` é redirecionada para `http://localhost:5274`.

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
- **AuthService**: gerencia token no `localStorage` (com `isPlatformBrowser` para SSR), métodos `login()`, `register()`, `logout()`, `isAuthenticated()`

---

## 🧪 Build de Produção

```bash
npm run build
```

O resultado será gerado em `dist/frontend/` (browser + server para SSR).

Para servir com SSR em produção:

```bash
npm run serve:ssr:frontend
```

---

## 🛠️ Tecnologias

| Tecnologia | Versão |
|---|---|
| Angular | 21 |
| TypeScript | ~5.9 |
| Reactive Forms | nativo |
| Angular SSR | @angular/ssr |
| HttpClient (Fetch API) | nativo |

---

## 📄 Licença

Projeto de estudo para fins de apresentação técnica — Ballastlane.
