-- =====================================================================
-- Script de criação do banco de dados
-- Sistema de Gestão de Livros Didáticos - IFBA Campus Vitória da Conquista
--
-- Reflete exatamente os models Sequelize em back_end/src/models.
-- O backend também consegue criar essas tabelas sozinho via
-- `sequelize.sync()` na primeira execução, mas este script é útil para
-- criar o banco manualmente, inspecionar o schema ou popular em outro
-- ambiente (ex: servidor de produção) sem depender do Node.
--
-- Uso:
--   mysql -u root -p < database/schema.sql
-- ou, dentro do cliente mysql:
--   SOURCE database/schema.sql;
-- =====================================================================

CREATE DATABASE IF NOT EXISTS livros_didaticos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE livros_didaticos;

-- Recomendado ao recriar o schema do zero em ambiente de desenvolvimento.
-- Comente as linhas abaixo se quiser preservar tabelas existentes.
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS devolucoes;
DROP TABLE IF EXISTS distribuicoes;
DROP TABLE IF EXISTS exemplares;
DROP TABLE IF EXISTS alunos;
DROP TABLE IF EXISTS livros;
DROP TABLE IF EXISTS turmas;
DROP TABLE IF EXISTS usuarios;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- usuarios (Usuario) — login do sistema (admin | servidor)
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(150) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  senha_hash    VARCHAR(255) NOT NULL,
  perfil        ENUM('admin', 'servidor') NOT NULL DEFAULT 'servidor',
  createdAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- turmas (Turma)
-- ---------------------------------------------------------------------
CREATE TABLE turmas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  curso       VARCHAR(150) NOT NULL,
  anoLetivo   INT NOT NULL,
  createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- alunos (Aluno) — N:1 turmas
-- ---------------------------------------------------------------------
CREATE TABLE alunos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(150) NOT NULL,
  matricula   VARCHAR(50) NOT NULL,
  turma_id    INT NOT NULL,
  createdAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_alunos_matricula (matricula),
  KEY idx_alunos_turma_id (turma_id),
  CONSTRAINT fk_alunos_turma
    FOREIGN KEY (turma_id) REFERENCES turmas (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- livros (Livro) — acervo (título)
-- ---------------------------------------------------------------------
CREATE TABLE livros (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  titulo            VARCHAR(200) NOT NULL,
  autor             VARCHAR(200) NOT NULL,
  disciplina        VARCHAR(100) NOT NULL,
  editora           VARCHAR(150) NULL,
  ano_edicao        INT NULL,
  quantidade_total  INT NOT NULL DEFAULT 0,
  createdAt         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- exemplares (Exemplar) — cópia física de um livro — N:1 livros
-- ---------------------------------------------------------------------
CREATE TABLE exemplares (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  livro_id            INT NOT NULL,
  codigo_patrimonial  VARCHAR(100) NOT NULL,
  estado_fisico       ENUM('novo', 'bom', 'regular', 'danificado') NOT NULL DEFAULT 'novo',
  status              ENUM('disponivel', 'distribuido', 'perdido', 'baixado') NOT NULL DEFAULT 'disponivel',
  createdAt           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_exemplares_codigo_patrimonial (codigo_patrimonial),
  KEY idx_exemplares_livro_id (livro_id),
  CONSTRAINT fk_exemplares_livro
    FOREIGN KEY (livro_id) REFERENCES livros (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- distribuicoes (Distribuicao) — empréstimo de um exemplar a um aluno
-- ---------------------------------------------------------------------
CREATE TABLE distribuicoes (
  id                        INT AUTO_INCREMENT PRIMARY KEY,
  aluno_id                  INT NOT NULL,
  exemplar_id               INT NOT NULL,
  data_distribuicao         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_prevista_devolucao   DATE NOT NULL,
  status                    ENUM('emAndamento', 'devolvido', 'atrasado') NOT NULL DEFAULT 'emAndamento',
  usuario_responsavel_id    INT NULL,
  createdAt                 DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt                 DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_distribuicoes_aluno_id (aluno_id),
  KEY idx_distribuicoes_exemplar_id (exemplar_id),
  KEY idx_distribuicoes_usuario_responsavel_id (usuario_responsavel_id),
  CONSTRAINT fk_distribuicoes_aluno
    FOREIGN KEY (aluno_id) REFERENCES alunos (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_distribuicoes_exemplar
    FOREIGN KEY (exemplar_id) REFERENCES exemplares (id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_distribuicoes_usuario_responsavel
    FOREIGN KEY (usuario_responsavel_id) REFERENCES usuarios (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- devolucoes (Devolucao) — 1:1 com distribuicoes
-- ---------------------------------------------------------------------
CREATE TABLE devolucoes (
  id                        INT AUTO_INCREMENT PRIMARY KEY,
  distribuicao_id           INT NOT NULL,
  data_devolucao            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado_fisico_devolucao   ENUM('novo', 'bom', 'regular', 'danificado') NOT NULL,
  observacoes               TEXT NULL,
  atrasada                  TINYINT NOT NULL DEFAULT 0,
  perdido                   TINYINT NOT NULL DEFAULT 0,
  usuario_responsavel_id    INT NULL,
  createdAt                 DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt                 DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_devolucoes_distribuicao_id (distribuicao_id),
  KEY idx_devolucoes_usuario_responsavel_id (usuario_responsavel_id),
  CONSTRAINT fk_devolucoes_distribuicao
    FOREIGN KEY (distribuicao_id) REFERENCES distribuicoes (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_devolucoes_usuario_responsavel
    FOREIGN KEY (usuario_responsavel_id) REFERENCES usuarios (id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- (Opcional) Usuário administrador inicial — login: admin@ifba.edu.br
-- senha em texto puro: admin123
--
-- O hash abaixo foi gerado de fato com bcryptjs (10 rounds) sobre
-- "admin123", então login funciona se você descomentar e rodar este
-- INSERT. Prefira rodar `npm run seed` (dentro de back_end) em vez
-- disso, pois o seed também cria turmas/alunos/livros de exemplo.
-- =====================================================================
-- INSERT INTO usuarios (nome, email, senha_hash, perfil)
-- VALUES (
--   'Administrador',
--   'admin@ifba.edu.br',
--   '$2b$10$SjB7ixn8Le52bDlaKIuTWOi91lfGgIj6eqK6/VQPQJ9WZ.7l9ial6',
--   'admin'
-- );
