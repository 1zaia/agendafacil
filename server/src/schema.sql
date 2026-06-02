-- Estrutura do banco do AgendaFácil.
-- Executado automaticamente na inicialização do servidor (idempotente).

CREATE TABLE IF NOT EXISTS professionals (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  specialty   VARCHAR(120),
  active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  duration_min  INTEGER NOT NULL DEFAULT 30 CHECK (duration_min > 0),
  price         NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS appointments (
  id               SERIAL PRIMARY KEY,
  client_name      VARCHAR(120) NOT NULL,
  client_phone     VARCHAR(40),
  professional_id  INTEGER NOT NULL REFERENCES professionals(id) ON DELETE RESTRICT,
  service_id       INTEGER NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  starts_at        TIMESTAMPTZ NOT NULL,
  status           VARCHAR(20) NOT NULL DEFAULT 'agendado'
                     CHECK (status IN ('agendado','confirmado','concluido','cancelado')),
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_starts_at ON appointments (starts_at);

-- Regra de negócio: um profissional não pode ter dois agendamentos no mesmo horário.
CREATE UNIQUE INDEX IF NOT EXISTS uq_prof_slot ON appointments (professional_id, starts_at);
