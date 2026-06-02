# Roteiro do vídeo de demonstração (~4 a 6 min)

> Requisito: o vídeo deve **demonstrar a operação da aplicação WEB** e **citar os
> integrantes do grupo**. Sugestão de duração: 4 a 6 minutos.

## 0. Abertura (20s)
- Mostrar a tela inicial da aplicação (na nuvem ou local).
- Falar: *"Este é o AgendaFácil, um sistema web de agendamento de serviços. Grupo
  composto por: [citar nome de cada integrante]."*

## 1. Visão geral e tecnologias (30s)
- Explicar rapidamente: front-end **React**, back-end **Node.js/Express**, banco
  **PostgreSQL**, tudo containerizado com **Docker** e publicado no **Render**.

## 2. Painel / Dashboard (30s)
- Mostrar os indicadores (agendamentos de hoje, por status, total).
- Comentar que os números vêm de consultas agregadas no banco.

## 3. Cadastros (60s)
- Aba **Profissionais**: cadastrar um profissional novo; editar; desativar/reativar.
- Aba **Serviços**: cadastrar um serviço (nome, duração, preço); editar o preço.

## 4. Agendamento — fluxo principal (90s)
- Aba **Agendamentos** → **Novo agendamento**: preencher cliente, telefone,
  profissional, serviço, data/hora e criar.
- Mostrar o agendamento aparecendo na lista com o valor do serviço.
- Alterar o **status** (agendado → confirmado → concluído) e ver a mudança.

## 5. Regra de negócio (40s) — diferencial
- Tentar criar **dois agendamentos para o mesmo profissional no mesmo horário**.
- Mostrar a mensagem de erro: *"Este profissional já possui um agendamento nesse horário."*
- Explicar que a regra é garantida por um **índice único no banco de dados**.

## 6. Filtros e exclusão (20s)
- Filtrar agendamentos por data e por status.
- Excluir um agendamento.

## 7. Docker / Nuvem (30s)
- Mostrar o `Dockerfile` e o `docker-compose.yml` rapidamente.
- Mostrar o painel do **Render** com o serviço **Live** e a URL pública.

## 8. Encerramento (15s)
- Repetir os nomes dos integrantes.
- Agradecer.

---
### Dicas de gravação
- Use uma ferramenta de captura de tela (OBS Studio, Xbox Game Bar `Win+G`, ou a
  gravação do PowerPoint).
- Tenha os dados de exemplo já carregados (o seed faz isso) para agilizar.
- Fale com calma; mostre o cursor clicando em cada item.
