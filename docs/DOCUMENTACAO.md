# AgendaFácil — Documentação do Projeto

> Documento base para gerar o **PDF de entrega**. Preencha os campos entre colchetes,
> exporte para PDF (ver instruções no fim) e entregue.

---

## Capa / Identificação

**Instituição:** [Nome da instituição]
**Disciplina:** [Nome da disciplina]
**Professor(a):** [Nome]
**Título do projeto:** AgendaFácil — Sistema Web de Agendamento de Serviços
**Data:** [mês/ano]

### Integrantes do grupo
| Nome completo | Matrícula |
|---------------|-----------|
| [Aluno 1] | |
| [Aluno 2] | |
| [Aluno 3] | |
| [Aluno 4] | |
| [Aluno 5] | |
| [Aluno 6] | |

**Link da aplicação (nuvem):** [https://agendafacil.onrender.com]
**Link do vídeo:** [URL do vídeo]
**Repositório:** [URL do GitHub]

---

## 1. Introdução
O **AgendaFácil** é uma aplicação web para gerenciamento de agendamentos de serviços,
voltada a estabelecimentos como salões de beleza, barbearias, clínicas e consultórios.
O sistema permite cadastrar os profissionais e os serviços oferecidos e registrar os
agendamentos dos clientes, controlando o andamento de cada atendimento.

## 2. Objetivos
- Centralizar e organizar a agenda de atendimentos de um estabelecimento.
- Evitar conflitos de horário para um mesmo profissional.
- Oferecer uma visão rápida (painel) da situação dos agendamentos.
- Demonstrar uma aplicação web completa com banco de dados, containerizada com Docker
  e publicada em nuvem.

## 3. Tecnologias utilizadas
| Camada | Tecnologia | Função |
|--------|-----------|--------|
| Front-end | React 18 + Vite | Interface (Single Page Application) |
| Back-end | Node.js 20 + Express | API REST |
| Banco de dados | PostgreSQL 16 | Persistência dos dados |
| Acesso a dados | node-postgres (`pg`) | Driver/conexão com o banco |
| Container | Docker (multi-stage) | Empacotamento da aplicação |
| Orquestração local | Docker Compose | App + banco para desenvolvimento |
| Nuvem | Render | Hospedagem da imagem Docker + PostgreSQL gerenciado |

## 4. Arquitetura
A aplicação adota uma arquitetura **cliente-servidor** empacotada em uma **imagem
Docker única**:

```
   Navegador  ──HTTP──►  Container (Render)            ──TCP/SSL──►  PostgreSQL
   (React SPA)           ┌───────────────────────┐                 (gerenciado
                         │  Express (Node.js)     │                  pelo Render)
                         │  • /api/*  → API REST  │
                         │  • /*      → arquivos  │
                         │            estáticos   │
                         │            (build do   │
                         │            React)      │
                         └───────────────────────┘
```

- O **Express** atende as rotas `/api/*` (JSON) e também serve os arquivos estáticos
  do build do React; rotas que não começam com `/api` devolvem o `index.html`
  (roteamento no cliente).
- O **Dockerfile** usa *multi-stage build*: um estágio compila o React, outro instala
  as dependências de produção do servidor, e o estágio final reúne tudo em uma imagem
  enxuta baseada em `node:20-alpine`.

## 5. Modelo de dados
Três tabelas principais:

**professionals** — profissionais que prestam os serviços
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | SERIAL (PK) | Identificador |
| name | VARCHAR | Nome |
| specialty | VARCHAR | Especialidade |
| active | BOOLEAN | Ativo/inativo |
| created_at | TIMESTAMPTZ | Data de cadastro |

**services** — serviços oferecidos
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | SERIAL (PK) | Identificador |
| name | VARCHAR | Nome do serviço |
| duration_min | INTEGER | Duração em minutos |
| price | NUMERIC(10,2) | Preço |
| active | BOOLEAN | Ativo/inativo |
| created_at | TIMESTAMPTZ | Data de cadastro |

**appointments** — agendamentos
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | SERIAL (PK) | Identificador |
| client_name | VARCHAR | Nome do cliente |
| client_phone | VARCHAR | Telefone |
| professional_id | INTEGER (FK) | → professionals |
| service_id | INTEGER (FK) | → services |
| starts_at | TIMESTAMPTZ | Data e hora do atendimento |
| status | VARCHAR | agendado / confirmado / concluido / cancelado |
| notes | TEXT | Observações |
| created_at | TIMESTAMPTZ | Data de criação |

**Regra de integridade:** índice único `(professional_id, starts_at)` — impede que o
mesmo profissional tenha dois agendamentos no mesmo horário.

## 6. Funcionalidades
- **Painel:** indicadores de agendamentos (hoje, por status, total) e agenda do dia.
- **Profissionais:** incluir, editar, ativar/desativar.
- **Serviços:** incluir, editar (duração e preço), ativar/desativar.
- **Agendamentos:** criar, listar com filtros (data e status), alterar status, excluir.
- **Validação de conflito de horário** com retorno de erro amigável (HTTP 409).

## 7. API REST (principais endpoints)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/health` | Verifica aplicação e banco |
| GET | `/api/professionals` | Lista profissionais |
| POST | `/api/professionals` | Cria profissional |
| PUT | `/api/professionals/:id` | Atualiza profissional |
| DELETE | `/api/professionals/:id` | Desativa profissional |
| GET | `/api/services` | Lista serviços |
| POST | `/api/services` | Cria serviço |
| PUT | `/api/services/:id` | Atualiza serviço |
| DELETE | `/api/services/:id` | Desativa serviço |
| GET | `/api/appointments` | Lista agendamentos (filtros: `date`, `status`) |
| GET | `/api/appointments/summary` | Indicadores do painel |
| POST | `/api/appointments` | Cria agendamento (valida conflito → 409) |
| PATCH | `/api/appointments/:id/status` | Altera o status |
| DELETE | `/api/appointments/:id` | Exclui agendamento |

## 8. Como executar localmente
**Com Docker (recomendado):**
```bash
docker compose up --build
# Acessar http://localhost:3001
```
A aplicação cria as tabelas e insere dados de exemplo automaticamente na primeira execução.

## 9. Publicação em nuvem (Docker)
A aplicação foi publicada no **Render** a partir da imagem gerada pelo `Dockerfile`,
com um banco PostgreSQL gerenciado. O passo a passo completo está em
`docs/DEPLOY-RENDER.md`. URL pública: [inserir link].

## 10. Testes realizados
- Build da imagem Docker e subida via Docker Compose (app + banco) — OK.
- Verificação de saúde (`/api/health`) e conexão com o banco — OK.
- CRUD de profissionais e serviços — OK.
- Criação de agendamento e bloqueio de conflito de horário (HTTP 409) — OK.
- Alteração de status, filtros e exclusão — OK.

## 11. Conclusão
O projeto cumpriu o objetivo de entregar uma aplicação web funcional, com banco de
dados, empacotada em Docker e publicada em nuvem. A arquitetura escolhida (imagem
única servindo API e front-end) simplificou o deploy mantendo a separação lógica
entre as camadas. Como evolução futura, poderiam ser incluídos autenticação de
usuários, notificações por e-mail/WhatsApp e uma visão de calendário.

---

### Como exportar este documento para PDF
- **VS Code:** instale a extensão *Markdown PDF* e use *"Markdown PDF: Export (pdf)"*.
- **Word/Google Docs:** cole o conteúdo, ajuste a formatação e exporte/baixe como PDF.
- **Online:** use um conversor de Markdown para PDF (ex.: dillinger.io, md2pdf).
- Adicione capturas de tela das telas (painel, agendamentos) para enriquecer o PDF.
