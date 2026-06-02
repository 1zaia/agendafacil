# Deploy do AgendaFácil no Render (via imagem Docker)

Este guia publica a aplicação no **Render** usando a imagem gerada pelo `Dockerfile`,
com um banco **PostgreSQL gerenciado**. O plano gratuito atende ao trabalho.

---

## ⚡ Caminho rápido (Blueprint) — recomendado
O repositório já inclui um arquivo **`render.yaml`** que descreve o banco e a aplicação.
Com ele, o deploy é quase automático:

1. Garanta que o código está no GitHub (Passo 0 abaixo — já feito).
2. Acesse <https://dashboard.render.com> e faça login (pode entrar com o GitHub).
3. Clique em **New +** → **Blueprint**.
4. Selecione o repositório `agendafacil` e clique em **Connect** → **Apply**.
5. O Render cria o **PostgreSQL** + o **Web Service** e conecta a `DATABASE_URL` sozinho.
6. Aguarde o status ficar **Live** e acesse a URL pública.

> Se preferir fazer manualmente (entender cada etapa), siga os passos numerados abaixo.

---

## Passo 0 — Subir o código para o GitHub
O Render faz o deploy a partir de um repositório Git.

```bash
cd AgendaFacil
git init
git add .
git commit -m "AgendaFacil - aplicacao de agendamento"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/agendafacil.git
git push -u origin main
```

---

## Passo 1 — Criar o banco PostgreSQL
1. Acesse <https://dashboard.render.com> e crie uma conta (pode entrar com o GitHub).
2. Clique em **New +** → **PostgreSQL**.
3. Preencha:
   - **Name**: `agendafacil-db`
   - **Database**: `agendafacil`
   - **Region**: escolha a mais próxima (ex.: *Ohio* / *Oregon*).
   - **Plan**: **Free**.
4. Clique em **Create Database** e aguarde o status ficar *Available*.
5. Na página do banco, copie a **Internal Database URL**
   (algo como `postgres://usuario:senha@host/agendafacil`). Guarde-a.

---

## Passo 2 — Criar o Web Service (a aplicação)
1. **New +** → **Web Service**.
2. Conecte o repositório do GitHub criado no Passo 0.
3. Configure:
   - **Name**: `agendafacil`
   - **Region**: **a mesma do banco** (importante para usar a URL interna).
   - **Runtime / Language**: **Docker** (o Render detecta o `Dockerfile` automaticamente).
   - **Plan**: **Free**.
4. Em **Environment Variables**, adicione:

   | Key            | Value                                   |
   |----------------|-----------------------------------------|
   | `DATABASE_URL` | *(cole a Internal Database URL do Passo 1)* |

   > Não é necessário definir `PORT`: o Render injeta a porta automaticamente e o
   > servidor já usa `process.env.PORT`.

5. Clique em **Create Web Service**.

---

## Passo 3 — Acompanhar o deploy
- O Render vai **buildar a imagem Docker** (estágios do `Dockerfile`) e iniciar o container.
- Na primeira execução, a aplicação cria as tabelas (`schema.sql`) e insere os dados de exemplo automaticamente.
- Quando o status ficar **Live**, acesse a URL pública gerada
  (ex.: `https://agendafacil.onrender.com`).

---

## Observações
- **Free tier "dorme"**: após ~15 min sem acesso o serviço hiberna; a primeira
  requisição seguinte pode levar ~30 s para "acordar". Normal para demonstração.
- **SSL**: a conexão com o banco do Render exige SSL — o `server/src/db.js` já
  habilita SSL automaticamente quando detecta um host `.render.com`.
- **Redeploy**: cada `git push` na branch `main` dispara um novo deploy automático.
- **Alternativa por Blueprint**: também é possível usar um arquivo `render.yaml`,
  mas o fluxo manual acima é mais didático para o trabalho.
