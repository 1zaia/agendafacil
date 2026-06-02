# AgendaFácil — Sistema Web de Agendamento de Serviços

Aplicação web para **agendamento de serviços** (salões, clínicas, consultórios, salas).
Permite cadastrar profissionais e serviços, marcar horários para clientes e acompanhar
o andamento dos atendimentos (agendado → confirmado → concluído / cancelado).

> Projeto acadêmico — Aplicação WEB containerizada com **Docker** e publicada em nuvem (**Render**).

---

## 1. Visão geral / Planejamento

| Item | Definição |
|------|-----------|
| **Tema** | Agendamento / Reservas de serviços |
| **Front-end** | React 18 + Vite (SPA) |
| **Back-end** | Node.js 20 + Express (API REST) |
| **Banco de dados** | PostgreSQL 16 |
| **Container** | Docker (multi-stage) + Docker Compose para dev local |
| **Nuvem** | Render (Web Service via imagem Docker + PostgreSQL gerenciado) |

### Por que esta arquitetura?
- **Imagem única** (front + back no mesmo container): o Express serve a API em `/api/*`
  e os arquivos estáticos do React (build do Vite). Isso simplifica o deploy no Render
  (1 Web Service) e atende ao requisito de "postar em nuvem empregando imagem Docker".
- **PostgreSQL gerenciado** do Render tem plano gratuito, atendendo ao requisito de
  "preferencialmente com emprego de Banco de Dados".

---

## 2. Funcionalidades

- **Dashboard** com indicadores (agendamentos de hoje, por status, totais).
- **Profissionais**: cadastrar, editar, ativar/desativar.
- **Serviços**: cadastrar, editar (duração e preço), ativar/desativar.
- **Agendamentos**: criar (cliente, serviço, profissional, data/hora), listar com
  filtros por data e status, mudar status e excluir.
- **Regra de negócio**: um profissional não pode ter dois agendamentos no mesmo horário
  (garantido por índice único no banco + tratamento de conflito na API → HTTP 409).

---

## 3. Modelo de dados

```
professionals (id, name, specialty, active, created_at)
services      (id, name, duration_min, price, active, created_at)
appointments  (id, client_name, client_phone, professional_id*, service_id*,
               starts_at, status, notes, created_at)
   * FK → professionals / services
   UNIQUE (professional_id, starts_at)   -- impede choque de horário
```

`status ∈ { agendado, confirmado, concluido, cancelado }`

---

## 4. Como executar

### 4.1 Local com Docker (recomendado — sobe app + banco)
```bash
docker compose up --build
# abre http://localhost:3001
```

### 4.2 Local sem Docker (modo desenvolvimento)
Pré-requisito: um PostgreSQL acessível (ou suba só o banco: `docker compose up db`).
```bash
# Terminal 1 - back-end
cd server
npm install
# configure as variáveis (veja .env.example) e:
npm run dev

# Terminal 2 - front-end (hot reload na porta 5173, com proxy p/ a API)
cd client
npm install
npm run dev
```

---

## 5. Deploy no Render (resumo)
Passo a passo completo em [`docs/DEPLOY-RENDER.md`](docs/DEPLOY-RENDER.md).

1. Subir o código para um repositório no GitHub.
2. Render → **New + → PostgreSQL** (free) → copiar a *Internal Database URL*.
3. Render → **New + → Web Service** → conectar o repo → Runtime **Docker**.
4. Em *Environment*, definir `DATABASE_URL` com a URL do passo 2.
5. Deploy. O Render builda a imagem do `Dockerfile` e publica a aplicação.

---

## 6. Entregáveis do trabalho
- [x] Aplicação WEB com banco de dados
- [x] Geração via **Docker** (`Dockerfile` + `docker-compose.yml`)
- [ ] Publicação em nuvem (**Render**) — ver `docs/DEPLOY-RENDER.md`
- [ ] **Vídeo** demonstrando a operação — roteiro em `docs/ROTEIRO-VIDEO.md`
- [ ] **Documento PDF** — base em `docs/DOCUMENTACAO.md`

## 7. Integrantes do grupo
> Preencher antes da entrega (também citar no vídeo):

| Nome completo | Matrícula | Função no projeto |
|---------------|-----------|-------------------|
| _Aluno 1_ | | |
| _Aluno 2_ | | |
| _Aluno 3_ | | |
| _Aluno 4_ | | |
| _Aluno 5_ | | |
| _Aluno 6_ | | |
