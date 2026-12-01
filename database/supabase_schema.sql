-- Barangay Helpdesk – Supabase PostgreSQL Schema
-- Converted from MySQL DDL in Barangay_Helpdesk_FINAL.docx (see README.md for documented assumptions & changes)

CREATE TABLE resident (
  resident_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  middle_name VARCHAR(50),
  birth_date DATE NOT NULL,
  sex VARCHAR(10) NOT NULL,
  contact_number VARCHAR(20) NOT NULL,
  email VARCHAR(100),
  house_number VARCHAR(20),
  street VARCHAR(100),
  purok VARCHAR(50) NOT NULL,
  registration_date TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_resident_email UNIQUE (email),
  CONSTRAINT chk_resident_sex CHECK (sex IN ('Male', 'Female'))
);

CREATE TABLE barangay_staff (
  staff_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  position VARCHAR(50) NOT NULL,
  contact_number VARCHAR(20),
  email VARCHAR(100),
  username VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL,
  CONSTRAINT uq_staff_username UNIQUE (username),
  CONSTRAINT uq_staff_email UNIQUE (email),
  CONSTRAINT chk_staff_role CHECK (role IN ('Admin', 'Staff', 'Secretary', 'Kagawad'))
);

-- ASSUMPTION: DDL not shown in the source document
CREATE TABLE complaint_category (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  CONSTRAINT uq_category_name UNIQUE (category_name)
);

CREATE TABLE complaint (                          -- MAJOR TABLE: full CRUD
  complaint_id SERIAL PRIMARY KEY,
  resident_id INT NOT NULL,
  category_id INT NOT NULL,
  assigned_staff_id INT,
  complaint_title VARCHAR(150) NOT NULL,
  complaint_description TEXT NOT NULL,
  incident_location VARCHAR(255) NOT NULL,
  incident_date DATE NOT NULL,
  submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_complaint_natural UNIQUE (resident_id, category_id, complaint_title, submission_date),
  CONSTRAINT fk_complaint_resident FOREIGN KEY (resident_id)
    REFERENCES resident(resident_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_complaint_category FOREIGN KEY (category_id)
    REFERENCES complaint_category(category_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_complaint_staff FOREIGN KEY (assigned_staff_id)
    REFERENCES barangay_staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX idx_complaint_category ON complaint(category_id);
CREATE INDEX idx_complaint_staff    ON complaint(assigned_staff_id);
CREATE INDEX idx_complaint_submit   ON complaint(submission_date DESC);

CREATE TABLE respondent (
  respondent_id SERIAL PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  contact_number VARCHAR(20),
  address VARCHAR(255),
  CONSTRAINT uq_respondent_identity UNIQUE (first_name, last_name, contact_number)
);

CREATE TABLE complaint_respondent (
  complaint_id INT NOT NULL,
  respondent_id INT NOT NULL,
  involvement_description VARCHAR(255),
  PRIMARY KEY (complaint_id, respondent_id),
  CONSTRAINT fk_cr_complaint FOREIGN KEY (complaint_id)
    REFERENCES complaint(complaint_id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_cr_respondent FOREIGN KEY (respondent_id)
    REFERENCES respondent(respondent_id) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE complaint_status_history (
  complaint_id INT NOT NULL,
  history_no INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remarks TEXT,
  updated_by INT NOT NULL,
  status_date TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (complaint_id, history_no),
  CONSTRAINT fk_csh_complaint FOREIGN KEY (complaint_id)
    REFERENCES complaint(complaint_id) ON DELETE CASCADE ON UPDATE CASCADE,
  -- ASSUMPTION: policy cut off in the source screenshot
  CONSTRAINT fk_csh_staff FOREIGN KEY (updated_by)
    REFERENCES barangay_staff(staff_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  -- CHANGE 1 (documented): allowed statuses enforced in the database
  CONSTRAINT chk_csh_status CHECK (status IN
    ('Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'))
);

-- Out-of-scope tables (created and lightly seeded; no API routes or UI screens)
CREATE TABLE request_type (
  request_type_id SERIAL PRIMARY KEY,
  request_type_name VARCHAR(100) NOT NULL,
  description VARCHAR(255),
  processing_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  CONSTRAINT uq_request_type_name UNIQUE (request_type_name),
  CONSTRAINT chk_processing_fee CHECK (processing_fee >= 0)
);

CREATE TABLE service_request (
  request_id SERIAL PRIMARY KEY,
  resident_id INT NOT NULL,
  request_type_id INT NOT NULL,
  assigned_staff_id INT,
  purpose VARCHAR(255) NOT NULL,
  submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
  completion_date TIMESTAMP,
  CONSTRAINT uq_sr_natural UNIQUE (resident_id, request_type_id, submission_date),
  CONSTRAINT fk_sr_request_type FOREIGN KEY (request_type_id)
    REFERENCES request_type(request_type_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sr_resident FOREIGN KEY (resident_id)
    REFERENCES resident(resident_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_sr_staff FOREIGN KEY (assigned_staff_id)
    REFERENCES barangay_staff(staff_id) ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE TABLE request_status_history (
  request_id INT NOT NULL,
  history_no INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  remarks TEXT,
  updated_by INT NOT NULL,
  status_date TIMESTAMP NOT NULL DEFAULT NOW(),
  PRIMARY KEY (request_id, history_no),
  CONSTRAINT fk_rsh_request FOREIGN KEY (request_id)
    REFERENCES service_request(request_id) ON DELETE CASCADE ON UPDATE CASCADE,
  -- ASSUMPTION: policy cut off in the source screenshot
  CONSTRAINT fk_rsh_staff FOREIGN KEY (updated_by)
    REFERENCES barangay_staff(staff_id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Lock all tables from Supabase's public Data API; Express connects as postgres and keeps full access.
ALTER TABLE resident ENABLE ROW LEVEL SECURITY;
ALTER TABLE barangay_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_category ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondent ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_respondent ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaint_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_type ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_status_history ENABLE ROW LEVEL SECURITY;
