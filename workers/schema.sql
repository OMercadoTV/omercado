-- Opcional. O Worker só grava aqui se o binding DB existir.
-- Não guarda o texto da matéria, só o que o portal exibe.

CREATE TABLE IF NOT EXISTS noticias (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  fonte_id TEXT NOT NULL,
  url TEXT NOT NULL,
  publicado_em TEXT NOT NULL,
  coletado_em TEXT NOT NULL,
  categoria TEXT NOT NULL
);
