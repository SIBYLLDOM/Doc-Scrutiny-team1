-- PROPOSED MySQL tables for when the module moves into the portal (MySQL 8, same DB as the portal).
-- All tables start with doc_scrutiny_ so they never clash with portal tables.
-- tender_id is the portal's bid number with "/" replaced by "_" (e.g. GEM_2027_B_1000001).
-- org_id = the portal's partner profile id (each company only sees its own rows).
-- Do not create these on the live DB yourselves - the mentor adds them at integration.

CREATE TABLE IF NOT EXISTS doc_scrutiny_checklist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  title VARCHAR(500) NOT NULL,
  clause_ref VARCHAR(255),
  source ENUM('ATC','Bid document','Corrigendum','Manual') NOT NULL DEFAULT 'Manual',
  mandatory TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('pending','uploaded','verified','not_applicable') NOT NULL DEFAULT 'pending',
  document_id INT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY (org_id, tender_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  doc_type VARCHAR(120) NOT NULL,
  current_version INT NOT NULL DEFAULT 1,
  validation ENUM('not_checked','passed','warnings','failed') NOT NULL DEFAULT 'not_checked',
  checks JSON,
  expires_on DATE NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY (org_id, tender_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  document_id INT NOT NULL,
  version INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  size_kb INT,
  note VARCHAR(500),
  uploaded_by VARCHAR(150),
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY (document_id, version)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_eligibility (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  criterion VARCHAR(500) NOT NULL,
  required_value VARCHAR(500),
  our_value VARCHAR(500),
  evidence_doc_id INT NULL,
  result ENUM('meets','does_not_meet','needs_review') NOT NULL DEFAULT 'needs_review',
  KEY (org_id, tender_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_red_flags (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  document_id INT NULL,
  severity ENUM('high','medium','low') NOT NULL,
  kind VARCHAR(40) NOT NULL,
  message VARCHAR(1000) NOT NULL,
  resolved TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY (org_id, tender_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_sign_off (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  step_order INT NOT NULL,
  role VARCHAR(80) NOT NULL,
  person_name VARCHAR(150),
  staff_id INT NULL,
  state ENUM('waiting','approved','rejected') NOT NULL DEFAULT 'waiting',
  remark VARCHAR(1000),
  decided_at DATETIME NULL,
  KEY (org_id, tender_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_error_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  tender_id VARCHAR(120) NOT NULL,
  document_name VARCHAR(255),
  error VARCHAR(1000) NOT NULL,
  caught_by ENUM('Doc Scrutiny','Reviewer','Portal rejection') NOT NULL,
  stage ENUM('Before submission','After submission') NOT NULL,
  reported_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  KEY (org_id)
);

CREATE TABLE IF NOT EXISTS doc_scrutiny_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  org_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  doc_type VARCHAR(120) NOT NULL,
  description VARCHAR(1000),
  body MEDIUMTEXT,
  placeholders JSON,
  updated_by VARCHAR(150),
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY (org_id)
);
