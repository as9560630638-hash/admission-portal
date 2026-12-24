-- Admission Portal — MySQL Schema
-- Compatible with MySQL 8.0+ / MariaDB 10.6+
-- Run: mysql -u root -p your_db_name < schema.sql

SET NAMES utf8mb4;
SET time_zone = '+05:30';

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            VARCHAR(36)  PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(20)  NOT NULL COMMENT 'ADMIN|MANAGER|ACCOUNTANT|CENTER|COORDINATOR',
  center_id     VARCHAR(36)  NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Computer Centres ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS computer_centers (
  id             VARCHAR(36)  PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  code           VARCHAR(50)  NOT NULL UNIQUE,
  address        TEXT         NOT NULL DEFAULT '',
  city           VARCHAR(100) NOT NULL DEFAULT '',
  state          VARCHAR(100) NOT NULL DEFAULT '',
  phone          VARCHAR(20)  NOT NULL DEFAULT '',
  email          VARCHAR(255) NOT NULL DEFAULT '',
  contact_person VARCHAR(255) NULL,
  wallet_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status         VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE|SUSPENDED|PENDING',
  manager_id     VARCHAR(36)  NULL,
  coordinator_id VARCHAR(36)  NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Course Categories ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_categories (
  id          VARCHAR(36)  PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description TEXT         NULL,
  is_active   TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Course Subcategories ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_subcategories (
  id          VARCHAR(36)  PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  description TEXT         NULL,
  category_id VARCHAR(36)  NOT NULL,
  is_active   TINYINT(1)   NOT NULL DEFAULT 1,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES course_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Courses ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS courses (
  id             VARCHAR(36)  PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  category       VARCHAR(255) NOT NULL DEFAULT 'General',
  category_id    VARCHAR(36)  NULL,
  subcategory_id VARCHAR(36)  NULL,
  duration       VARCHAR(100) NOT NULL DEFAULT '1 Year',
  base_fee       DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  center_id      VARCHAR(36)  NULL,
  college_id     VARCHAR(36)  NULL,
  university_id  VARCHAR(36)  NULL,
  board_id       VARCHAR(36)  NULL,
  is_active      TINYINT(1)   NOT NULL DEFAULT 1,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id)    REFERENCES course_categories(id),
  FOREIGN KEY (subcategory_id) REFERENCES course_subcategories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Course Timelines ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS course_timelines (
  id              VARCHAR(36)  PRIMARY KEY,
  course_id       VARCHAR(36)  NOT NULL,
  label           VARCHAR(255) NOT NULL,
  duration_months INT          NOT NULL DEFAULT 12,
  billing_mode    VARCHAR(20)  NOT NULL DEFAULT 'YEAR_WISE' COMMENT 'YEAR_WISE|SEMESTER_WISE',
  total_fee       DECIMAL(12,2) NOT NULL,
  year_fee        DECIMAL(12,2) NULL,
  semester_fee    DECIMAL(12,2) NULL,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Discounts ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS discounts (
  id             VARCHAR(36)  PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  scope          VARCHAR(20)  NOT NULL DEFAULT 'GLOBAL' COMMENT 'GLOBAL|CATEGORY|SUBCATEGORY|COURSE|TIMELINE',
  type           VARCHAR(20)  NOT NULL DEFAULT 'FLAT' COMMENT 'FLAT|PERCENTAGE',
  value          DECIMAL(10,2) NOT NULL,
  category_id    VARCHAR(36)  NULL,
  subcategory_id VARCHAR(36)  NULL,
  course_id      VARCHAR(36)  NULL,
  timeline_id    VARCHAR(36)  NULL,
  is_active      TINYINT(1)   NOT NULL DEFAULT 1,
  valid_from     DATETIME     NULL,
  valid_until    DATETIME     NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Universities ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS universities (
  id         VARCHAR(36)  PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  code       VARCHAR(50)  NOT NULL UNIQUE,
  location   VARCHAR(255) NOT NULL DEFAULT '',
  city       VARCHAR(100) NOT NULL DEFAULT '',
  state      VARCHAR(100) NOT NULL DEFAULT '',
  phone      VARCHAR(20)  NULL,
  email      VARCHAR(255) NULL,
  website    VARCHAR(255) NULL,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Colleges ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS colleges (
  id            VARCHAR(36)  PRIMARY KEY,
  name          VARCHAR(255) NOT NULL,
  code          VARCHAR(50)  NOT NULL UNIQUE,
  university_id VARCHAR(36)  NULL,
  location      VARCHAR(255) NOT NULL DEFAULT '',
  city          VARCHAR(100) NOT NULL DEFAULT '',
  state         VARCHAR(100) NOT NULL DEFAULT '',
  phone         VARCHAR(20)  NULL,
  email         VARCHAR(255) NULL,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Boards ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS boards (
  id         VARCHAR(36)  PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  code       VARCHAR(50)  NOT NULL UNIQUE,
  location   VARCHAR(255) NOT NULL DEFAULT '',
  state      VARCHAR(100) NOT NULL DEFAULT '',
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Student Admissions ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_admissions (
  id               VARCHAR(36)   PRIMARY KEY,
  application_no   VARCHAR(50)   NOT NULL UNIQUE,
  student_name     VARCHAR(255)  NOT NULL,
  first_name       VARCHAR(100)  NOT NULL DEFAULT '',
  last_name        VARCHAR(100)  NOT NULL DEFAULT '',
  father_name      VARCHAR(255)  NOT NULL DEFAULT '',
  mother_name      VARCHAR(255)  NOT NULL DEFAULT '',
  guardian_name    VARCHAR(255)  NOT NULL DEFAULT '',
  guardian_phone   VARCHAR(20)   NULL,
  phone            VARCHAR(20)   NOT NULL,
  alternate_phone  VARCHAR(20)   NULL,
  email            VARCHAR(255)  NULL,
  alternate_email  VARCHAR(255)  NULL,
  aadhar_no        VARCHAR(20)   NULL,
  apaar_id         VARCHAR(50)   NULL,
  deb_id           VARCHAR(50)   NULL,
  address          TEXT          NOT NULL DEFAULT '',
  city             VARCHAR(100)  NOT NULL DEFAULT '',
  state            VARCHAR(100)  NOT NULL DEFAULT '',
  center_id        VARCHAR(36)   NULL,
  college_id       VARCHAR(36)   NULL,
  university_id    VARCHAR(36)   NULL,
  board_id         VARCHAR(36)   NULL,
  course_id        VARCHAR(36)   NOT NULL,
  timeline_id      VARCHAR(36)   NULL,
  status           VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
  docs_status      VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
  rejection_reason TEXT          NULL,
  rejected_by_role VARCHAR(50)   NULL,
  rejected_at      DATETIME      NULL,
  total_fee        DECIMAL(12,2) NOT NULL DEFAULT 0,
  paid_fee         DECIMAL(12,2) NOT NULL DEFAULT 0,
  current_semester INT           NOT NULL DEFAULT 1,
  remarks          TEXT          NULL,
  created_by_id    VARCHAR(36)   NOT NULL,
  created_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Document Items ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS document_items (
  id           VARCHAR(36)  PRIMARY KEY,
  admission_id VARCHAR(36)  NOT NULL,
  doc_type     VARCHAR(100) NOT NULL,
  status       VARCHAR(20)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING|VERIFIED|MISSING',
  file_url     VARCHAR(500) NULL,
  note         TEXT         NULL,
  verified_at  DATETIME     NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admission_id) REFERENCES student_admissions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Fee Transactions ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fee_transactions (
  id             VARCHAR(36)   PRIMARY KEY,
  admission_id   VARCHAR(36)   NOT NULL,
  amount         DECIMAL(12,2) NOT NULL,
  payment_mode   VARCHAR(50)   NOT NULL DEFAULT 'CASH',
  reference_no   VARCHAR(100)  NULL,
  semester       INT           NOT NULL DEFAULT 1,
  recorded_by_id VARCHAR(36)   NOT NULL,
  paid_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admission_id) REFERENCES student_admissions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Wallet Transactions ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id         VARCHAR(36)   PRIMARY KEY,
  center_id  VARCHAR(36)   NOT NULL,
  amount     DECIMAL(12,2) NOT NULL,
  type       VARCHAR(20)   NOT NULL COMMENT 'RECHARGE|DEDUCTION',
  note       TEXT          NULL,
  created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (center_id) REFERENCES computer_centers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Issue Tickets ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS issue_tickets (
  id          VARCHAR(36)  PRIMARY KEY,
  ticket_no   VARCHAR(50)  NOT NULL UNIQUE,
  center_id   VARCHAR(36)  NOT NULL,
  title       VARCHAR(255) NOT NULL,
  description TEXT         NOT NULL,
  category    VARCHAR(100) NOT NULL DEFAULT '',
  status      VARCHAR(20)  NOT NULL DEFAULT 'OPEN' COMMENT 'OPEN|IN_PROGRESS|RESOLVED',
  resolution  TEXT         NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (center_id) REFERENCES computer_centers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Coordinator Commissions ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coordinator_commissions (
  id             VARCHAR(36)   PRIMARY KEY,
  coordinator_id VARCHAR(36)   NOT NULL,
  center_id      VARCHAR(36)   NOT NULL,
  admission_id   VARCHAR(36)   NULL,
  amount         DECIMAL(12,2) NOT NULL,
  status         VARCHAR(20)   NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING|PAID',
  note           TEXT          NULL,
  created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at        DATETIME      NULL,
  FOREIGN KEY (coordinator_id) REFERENCES users(id),
  FOREIGN KEY (center_id)      REFERENCES computer_centers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── System Settings ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS system_settings (
  id                           VARCHAR(36)  PRIMARY KEY DEFAULT 'singleton',
  fluctuating_fees_enabled     TINYINT(1)  NOT NULL DEFAULT 0,
  wallet_recharge_enabled      TINYINT(1)  NOT NULL DEFAULT 1,
  multiple_fee_plans_enabled   TINYINT(1)  NOT NULL DEFAULT 1,
  next_year_auto_update_enabled TINYINT(1) NOT NULL DEFAULT 1,
  secondary_pin_hash           VARCHAR(255) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO system_settings (id) VALUES ('singleton');

-- ─── Activity Logs ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id          VARCHAR(36)  PRIMARY KEY,
  actor_id    VARCHAR(36)  NOT NULL,
  role        VARCHAR(50)  NOT NULL,
  action      VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL DEFAULT '',
  details     TEXT         NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Useful indexes ───────────────────────────────────────────────────────────
CREATE INDEX idx_admissions_center   ON student_admissions(center_id);
CREATE INDEX idx_admissions_status   ON student_admissions(status);
CREATE INDEX idx_admissions_created  ON student_admissions(created_at);
CREATE INDEX idx_wallet_center       ON wallet_transactions(center_id);
CREATE INDEX idx_activity_actor      ON activity_logs(actor_id);
CREATE INDEX idx_courses_category    ON courses(category_id);
CREATE INDEX idx_users_center        ON users(center_id);
CREATE INDEX idx_centers_manager     ON computer_centers(manager_id);
CREATE INDEX idx_centers_coordinator ON computer_centers(coordinator_id);
