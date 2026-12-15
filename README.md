# Chronos Frontend

Interface web (SPA) da plataforma **Chronos**, construída com **React 19**, **Vite 8** e **Tailwind CSS 4**, oferecendo gerenciamento de workspaces, pastas e projetos, testes de API HTTP, modelagem de arquitetura de software, simulações de impacto e linha do tempo de atividades.

## Tecnologias Utilizadas

- **React 19** (`react`, `react-dom`)
- **React Router DOM 7** (`react-router-dom`)
- **Vite 8** (`vite`, `@vitejs/plugin-react`)
- **Tailwind CSS 4** (`tailwindcss`, `@tailwindcss/vite`)
- **Axios** (`axios`) com interceptors para autenticação JWT
- **Lucide React** (`lucide-react`) para iconografia
- **Oxlint** (`oxlint`) para análise estática de código

---

## Estrutura do Projeto

```text
src/
├── api/
│   └── client.js              # Instância Axios, baseURL e interceptors JWT/401
├── components/
│   ├── AccountLayout.jsx      # Layout das páginas de conta e configurações
│   ├── ChronosLogo.jsx        # Identidade visual
│   └── ProjectLayout.jsx      # Layout lateral dos módulos de um projeto
├── context/
│   └── AuthContext.jsx        # Estado global de autenticação e workspace
├── pages/
│   ├── LandingPage.jsx        # Página inicial pública (/)
│   ├── LoginPage.jsx          # Autenticação (/login)
│   ├── RegisterPage.jsx       # Cadastro de usuário (/register)
│   ├── MyProjectsPage.jsx     # Workspace, pastas e projetos (/projects)
│   ├── ProjectOverviewPage.jsx    # Métricas e resumo (/projects/:projectId/overview)
│   ├── ApiTestingPage.jsx         # Testes HTTP (/projects/:projectId/api-testing)
│   ├── SoftwareArchitecturePage.jsx # Grafo de arquitetura (/projects/:projectId/architecture)
│   ├── SimulationsPage.jsx        # Simulações de impacto (/projects/:projectId/simulations)
│   ├── ProjectHistoryPage.jsx     # Histórico de atividades (/projects/:projectId/history)
│   ├── UserProfilePage.jsx        # Perfil do usuário (/profile)
│   ├── SettingsPage.jsx           # Configurações (/settings)
│   └── IntegrationsPage.jsx       # Integrações (/integrations)
├── App.jsx                    # Definição de rotas públicas e protegidas
└── main.jsx                   # Ponto de entrada da aplicação
```

---

## Variáveis de Ambiente

Baseado em [`.env.example`](.env.example):

| Variável | Descrição | Padrão |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | URL base das requisições da API | `/api` |

> Em desenvolvimento, o [`vite.config.js`](vite.config.js) configura um proxy automático de `/api` para `http://localhost:8080`. Em produção (EC2 + Nginx), o Nginx faz o proxy reverso de `/api/` para o backend Spring Boot.

---

## Execução Local

### 1. Pré-requisitos
- **Node.js** (v20+ recomendado; validado em v24)
- **npm**
- Backend do Chronos em execução em `http://localhost:8080`

### 2. Instalar dependências e iniciar

```bash
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:5173`.

### 3. Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite na porta `5173` |
| `npm run build` | Gera o bundle estático de produção na pasta `dist/` |
| `npm run preview` | Pré-visualiza localmente o build de produção |
| `npm run lint` | Executa o linter `oxlint` no código-fonte |

### 4. Build para Produção (EC2 / Nginx)

```bash
VITE_API_BASE_URL=/api npm run build
```

Os arquivos gerados em `dist/` devem ser servidos pelo servidor web (ex.: `/var/www/chronos` no Nginx, com fallback `try_files $uri $uri/ /index.html;` para o React Router).
