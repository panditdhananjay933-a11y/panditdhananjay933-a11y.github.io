-- ============================================================
-- PANDIT DHANANJAY — DATABASE SCHEMA
-- Run this in your MySQL/MariaDB after creating the database:
--   CREATE DATABASE panditdhananjay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
--   USE panditdhananjay;
--   SOURCE schema.sql;
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET NAMES utf8mb4;

-- ── Admins ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `admins` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `username`        VARCHAR(80)  NOT NULL UNIQUE,
  `email`           VARCHAR(180) NOT NULL UNIQUE,
  `password_hash`   VARCHAR(255) NOT NULL,
  `full_name`       VARCHAR(120) DEFAULT NULL,
  `last_login`      DATETIME     DEFAULT NULL,
  `login_attempts`  TINYINT UNSIGNED DEFAULT 0,
  `locked_until`    DATETIME     DEFAULT NULL,
  `remember_token`  VARCHAR(64)  DEFAULT NULL,
  `created_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Profile ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `profile` (
  `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `full_name`        VARCHAR(120) NOT NULL DEFAULT 'Pandit Dhananjay',
  `nickname`         VARCHAR(80)  DEFAULT NULL,
  `title`            VARCHAR(200) NOT NULL DEFAULT 'Software Developer & Creative Technologist',
  `tagline`          VARCHAR(255) DEFAULT 'Building Ideas Into Digital Reality.',
  `about_short`      TEXT         DEFAULT NULL,
  `biography`        LONGTEXT     DEFAULT NULL,
  `career_objective` TEXT         DEFAULT NULL,
  `location`         VARCHAR(120) DEFAULT 'Nepal',
  `email`            VARCHAR(180) DEFAULT NULL,
  `phone`            VARCHAR(30)  DEFAULT NULL,
  `website`          VARCHAR(255) DEFAULT 'https://panditdhananjay.com.np',
  `profile_photo`    VARCHAR(255) DEFAULT NULL,
  `cover_photo`      VARCHAR(255) DEFAULT NULL,
  `resume_file`      VARCHAR(255) DEFAULT NULL,
  `resume_version`   VARCHAR(20)  DEFAULT NULL,
  `resume_updated`   DATETIME     DEFAULT NULL,
  `availability`     ENUM('open','busy','unavailable') DEFAULT 'open',
  `availability_text`VARCHAR(120) DEFAULT 'Open to opportunities',
  `current_focus`    VARCHAR(255) DEFAULT NULL,
  `philosophy`       TEXT         DEFAULT NULL,
  `is_published`     TINYINT(1)   DEFAULT 1,
  `updated_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Social Links ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `social_links` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `platform`   VARCHAR(50)  NOT NULL,
  `label`      VARCHAR(80)  DEFAULT NULL,
  `url`        VARCHAR(500) NOT NULL,
  `icon_class` VARCHAR(80)  DEFAULT NULL,
  `is_active`  TINYINT(1)   DEFAULT 1,
  `sort_order` SMALLINT     DEFAULT 0
) ENGINE=InnoDB;

-- ── Skills ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `skills` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`       VARCHAR(100) NOT NULL,
  `category`   VARCHAR(80)  DEFAULT 'general',
  `level`      ENUM('learning','familiar','comfortable','proficient','experienced') DEFAULT 'comfortable',
  `icon_url`   VARCHAR(255) DEFAULT NULL,
  `icon_class` VARCHAR(100) DEFAULT NULL,
  `is_active`  TINYINT(1)   DEFAULT 1,
  `sort_order` SMALLINT     DEFAULT 0
) ENGINE=InnoDB;

-- ── Services ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `services` (
  `id`           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`        VARCHAR(150) NOT NULL,
  `icon`         VARCHAR(10)  DEFAULT '🛠',
  `description`  TEXT         DEFAULT NULL,
  `deliverables` TEXT         DEFAULT NULL,
  `is_active`    TINYINT(1)   DEFAULT 1,
  `sort_order`   SMALLINT     DEFAULT 0
) ENGINE=InnoDB;

-- ── Education ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `education` (
  `id`           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `institution`  VARCHAR(200) NOT NULL,
  `degree`       VARCHAR(150) DEFAULT NULL,
  `field`        VARCHAR(150) DEFAULT NULL,
  `start_date`   VARCHAR(20)  DEFAULT NULL,
  `end_date`     VARCHAR(20)  DEFAULT NULL,
  `is_current`   TINYINT(1)   DEFAULT 0,
  `location`     VARCHAR(120) DEFAULT NULL,
  `description`  TEXT         DEFAULT NULL,
  `gpa`          VARCHAR(20)  DEFAULT NULL,
  `courses`      TEXT         DEFAULT NULL,
  `achievements` TEXT         DEFAULT NULL,
  `is_active`    TINYINT(1)   DEFAULT 1,
  `sort_order`   SMALLINT     DEFAULT 0
) ENGINE=InnoDB;

-- ── Experience ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `experience` (
  `id`           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `job_title`    VARCHAR(150) NOT NULL,
  `organization` VARCHAR(200) NOT NULL,
  `type`         ENUM('work','internship','freelance','volunteer') DEFAULT 'work',
  `start_date`   VARCHAR(20)  DEFAULT NULL,
  `end_date`     VARCHAR(20)  DEFAULT NULL,
  `is_current`   TINYINT(1)   DEFAULT 0,
  `location`     VARCHAR(120) DEFAULT NULL,
  `description`  TEXT         DEFAULT NULL,
  `achievements` TEXT         DEFAULT NULL,
  `skills_used`  TEXT         DEFAULT NULL,
  `is_active`    TINYINT(1)   DEFAULT 1,
  `sort_order`   SMALLINT     DEFAULT 0
) ENGINE=InnoDB;

-- ── Projects ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `projects` (
  `id`              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`           VARCHAR(200) NOT NULL,
  `subtitle`        VARCHAR(255) DEFAULT NULL,
  `slug`            VARCHAR(220) NOT NULL UNIQUE,
  `short_desc`      VARCHAR(500) DEFAULT NULL,
  `description`     LONGTEXT     DEFAULT NULL,
  `problem`         TEXT         DEFAULT NULL,
  `solution`        TEXT         DEFAULT NULL,
  `process`         TEXT         DEFAULT NULL,
  `challenges`      TEXT         DEFAULT NULL,
  `lessons`         TEXT         DEFAULT NULL,
  `future`          TEXT         DEFAULT NULL,
  `thumbnail`       VARCHAR(255) DEFAULT NULL,
  `category`        VARCHAR(80)  DEFAULT 'web',
  `tech_stack`      TEXT         DEFAULT NULL,
  `tags`            TEXT         DEFAULT NULL,
  `github_url`      VARCHAR(500) DEFAULT NULL,
  `live_url`        VARCHAR(500) DEFAULT NULL,
  `role`            VARCHAR(120) DEFAULT NULL,
  `team`            VARCHAR(120) DEFAULT NULL,
  `duration`        VARCHAR(80)  DEFAULT NULL,
  `year`            VARCHAR(10)  DEFAULT NULL,
  `status`          ENUM('completed','in-progress','planning','archived') DEFAULT 'completed',
  `is_featured`     TINYINT(1)   DEFAULT 0,
  `is_published`    TINYINT(1)   DEFAULT 0,
  `in_orbit`        TINYINT(1)   DEFAULT 0,
  `sort_order`      SMALLINT     DEFAULT 0,
  `created_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Project Images ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `project_images` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `project_id` INT UNSIGNED NOT NULL,
  `file_path`  VARCHAR(255) NOT NULL,
  `alt_text`   VARCHAR(200) DEFAULT NULL,
  `sort_order` SMALLINT     DEFAULT 0,
  FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ── Certificates ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `certificates` (
  `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`            VARCHAR(200) NOT NULL,
  `issuer`           VARCHAR(200) NOT NULL,
  `issue_date`       VARCHAR(20)  DEFAULT NULL,
  `expiry_date`      VARCHAR(20)  DEFAULT NULL,
  `credential_id`    VARCHAR(100) DEFAULT NULL,
  `credential_url`   VARCHAR(500) DEFAULT NULL,
  `image_path`       VARCHAR(255) DEFAULT NULL,
  `category`         VARCHAR(80)  DEFAULT 'other',
  `description`      TEXT         DEFAULT NULL,
  `skills`           TEXT         DEFAULT NULL,
  `is_public`        TINYINT(1)   DEFAULT 1,
  `in_orbit`         TINYINT(1)   DEFAULT 1,
  `is_active`        TINYINT(1)   DEFAULT 1,
  `sort_order`       SMALLINT     DEFAULT 0,
  `created_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Documents ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `documents` (
  `id`          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`       VARCHAR(200) NOT NULL,
  `description` TEXT         DEFAULT NULL,
  `file_path`   VARCHAR(255) NOT NULL,
  `thumbnail`   VARCHAR(255) DEFAULT NULL,
  `category`    ENUM('resume','cv','certificate','project-report','research','portfolio','academic','other') DEFAULT 'other',
  `file_size`   INT UNSIGNED DEFAULT 0,
  `is_public`   TINYINT(1)   DEFAULT 1,
  `in_orbit`    TINYINT(1)   DEFAULT 1,
  `sort_order`  SMALLINT     DEFAULT 0,
  `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Blog Posts ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `blog_posts` (
  `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`            VARCHAR(255) NOT NULL,
  `slug`             VARCHAR(280) NOT NULL UNIQUE,
  `excerpt`          VARCHAR(600) DEFAULT NULL,
  `content`          LONGTEXT     DEFAULT NULL,
  `thumbnail`        VARCHAR(255) DEFAULT NULL,
  `category`         VARCHAR(80)  DEFAULT 'general',
  `tags`             TEXT         DEFAULT NULL,
  `read_time`        VARCHAR(20)  DEFAULT NULL,
  `seo_title`        VARCHAR(255) DEFAULT NULL,
  `seo_description`  VARCHAR(400) DEFAULT NULL,
  `status`           ENUM('draft','published') DEFAULT 'draft',
  `published_at`     DATETIME     DEFAULT NULL,
  `created_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Testimonials ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `testimonials` (
  `id`           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`         VARCHAR(120) NOT NULL,
  `role`         VARCHAR(150) DEFAULT NULL,
  `company`      VARCHAR(150) DEFAULT NULL,
  `photo`        VARCHAR(255) DEFAULT NULL,
  `initials`     VARCHAR(5)   DEFAULT NULL,
  `feedback`     TEXT         NOT NULL,
  `project`      VARCHAR(150) DEFAULT NULL,
  `is_placeholder` TINYINT(1) DEFAULT 1,
  `is_active`    TINYINT(1)   DEFAULT 1,
  `sort_order`   SMALLINT     DEFAULT 0,
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Orbital Cards ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `orbital_cards` (
  `id`           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`        VARCHAR(200) NOT NULL,
  `subtitle`     VARCHAR(255) DEFAULT NULL,
  `description`  TEXT         DEFAULT NULL,
  `image_path`   VARCHAR(255) DEFAULT NULL,
  `card_type`    ENUM('project','certificate','resume','profile','skill','document','custom') DEFAULT 'custom',
  `ref_id`       INT UNSIGNED DEFAULT NULL,
  `orbit_number` TINYINT UNSIGNED DEFAULT 1,
  `card_size`    ENUM('sm','md','lg') DEFAULT 'md',
  `link_url`     VARCHAR(500) DEFAULT NULL,
  `action_label` VARCHAR(80)  DEFAULT NULL,
  `is_active`    TINYINT(1)   DEFAULT 1,
  `sort_order`   SMALLINT     DEFAULT 0,
  `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Gallery ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `gallery` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `title`      VARCHAR(200) DEFAULT NULL,
  `caption`    TEXT         DEFAULT NULL,
  `file_path`  VARCHAR(255) NOT NULL,
  `type`       ENUM('photo','video') DEFAULT 'photo',
  `category`   VARCHAR(80)  DEFAULT 'general',
  `alt_text`   VARCHAR(255) DEFAULT NULL,
  `is_active`  TINYINT(1)   DEFAULT 1,
  `sort_order` SMALLINT     DEFAULT 0,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Contact Messages ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `name`       VARCHAR(120) NOT NULL,
  `email`      VARCHAR(180) NOT NULL,
  `subject`    VARCHAR(255) DEFAULT NULL,
  `project`    VARCHAR(100) DEFAULT NULL,
  `budget`     VARCHAR(50)  DEFAULT NULL,
  `message`    TEXT         NOT NULL,
  `is_read`    TINYINT(1)   DEFAULT 0,
  `is_archived`TINYINT(1)   DEFAULT 0,
  `ip_address` VARCHAR(45)  DEFAULT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Site Settings ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `site_settings` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `setting_key`VARCHAR(100) NOT NULL UNIQUE,
  `setting_value` TEXT      DEFAULT NULL,
  `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Media ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `media` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `filename`   VARCHAR(255) NOT NULL,
  `original_name` VARCHAR(255) DEFAULT NULL,
  `file_path`  VARCHAR(255) NOT NULL,
  `file_type`  VARCHAR(50)  DEFAULT NULL,
  `file_size`  INT UNSIGNED DEFAULT 0,
  `folder`     VARCHAR(80)  DEFAULT 'general',
  `alt_text`   VARCHAR(255) DEFAULT NULL,
  `caption`    TEXT         DEFAULT NULL,
  `uploaded_at`DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Activity Logs ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `admin_id`   INT UNSIGNED DEFAULT NULL,
  `action`     VARCHAR(100) NOT NULL,
  `details`    TEXT         DEFAULT NULL,
  `ip_address` VARCHAR(45)  DEFAULT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── CSRF Tokens ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS `csrf_tokens` (
  `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `token`      VARCHAR(64)  NOT NULL UNIQUE,
  `session_id` VARCHAR(128) NOT NULL,
  `created_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (`session_id`)
) ENGINE=InnoDB;

-- ── Default site settings ────────────────────────────────────
INSERT IGNORE INTO `site_settings` (`setting_key`, `setting_value`) VALUES
('site_title',       'Pandit Dhananjay — Software Developer & Creative Technologist'),
('site_description', 'Personal portfolio of Pandit Dhananjay — software developer and creative technologist from Nepal.'),
('site_url',         'https://panditdhananjay.com.np'),
('orbital_speed',    '0.3'),
('orbital_direction','1'),
('orbital_paused',   '0'),
('theme',            'dark'),
('maintenance_mode', '0'),
('google_analytics', ''),
('footer_text',      'Designed with curiosity. Built with creativity. Powered by coffee and code.');

-- ── Default profile ──────────────────────────────────────────
INSERT IGNORE INTO `profile` (`id`,`full_name`,`title`,`tagline`,`location`,`email`,`website`,`philosophy`,`availability`,`availability_text`) VALUES
(1, 'Pandit Dhananjay', 'Software Developer & Creative Technologist',
 'Building Ideas Into Digital Reality.', 'Nepal', 'contact@panditdhananjay.com.np',
 'https://panditdhananjay.com.np',
 'Technology becomes powerful when it solves real problems and creates meaningful experiences.',
 'open', 'Open to opportunities');

SET FOREIGN_KEY_CHECKS = 1;
