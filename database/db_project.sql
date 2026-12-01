-- Barangay Helpdesk – Original MySQL 8.4 DDL & Seed Reconstruction
-- Reconstructed from Barangay_Helpdesk_FINAL.docx (Phase 3 HeidiSQL DDL screenshots)
-- Engine: InnoDB · Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS `barangay_helpdesk`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE `barangay_helpdesk`;

-- ---------------------------------------------------------------------------
-- 1. Lookup & Strong Parent Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `barangay_staff` (
  `staff_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `position` varchar(50) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `username` varchar(50) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` varchar(30) NOT NULL,
  PRIMARY KEY (`staff_id`),
  UNIQUE KEY `uq_staff_username` (`username`),
  UNIQUE KEY `uq_staff_email` (`email`),
  CONSTRAINT `chk_staff_role` CHECK ((`role` in (_utf8mb4'Admin',_utf8mb4'Staff',_utf8mb4'Secretary',_utf8mb4'Kagawad')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ASSUMPTION: complaint_category DDL is not shown in the source document;
-- reconstructed from Phase 1/2/3 specifications (category_name NOT NULL UNIQUE, description nullable).
CREATE TABLE IF NOT EXISTS `complaint_category` (
  `category_id` int unsigned NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_category_name` (`category_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `request_type` (
  `request_type_id` int unsigned NOT NULL AUTO_INCREMENT,
  `request_type_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `processing_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`request_type_id`),
  UNIQUE KEY `uq_request_type_name` (`request_type_name`),
  CONSTRAINT `chk_processing_fee` CHECK ((`processing_fee` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `resident` (
  `resident_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
  `birth_date` date NOT NULL,
  `sex` varchar(10) NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `house_number` varchar(20) DEFAULT NULL,
  `street` varchar(100) DEFAULT NULL,
  `purok` varchar(50) NOT NULL,
  `registration_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`resident_id`),
  UNIQUE KEY `uq_resident_email` (`email`),
  CONSTRAINT `chk_resident_sex` CHECK ((`sex` in (_utf8mb4'Male',_utf8mb4'Female')))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Final respondent DDL (includes uq_respondent_identity, not the earlier draft).
CREATE TABLE IF NOT EXISTS `respondent` (
  `respondent_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`respondent_id`),
  UNIQUE KEY `uq_respondent_identity` (`first_name`,`last_name`,`contact_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------------
-- 2. Main Transaction Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `complaint` (
  `complaint_id` int unsigned NOT NULL AUTO_INCREMENT,
  `resident_id` int unsigned NOT NULL,
  `category_id` int unsigned NOT NULL,
  `assigned_staff_id` int unsigned DEFAULT NULL,
  `complaint_title` varchar(150) NOT NULL,
  `complaint_description` text NOT NULL,
  `incident_location` varchar(255) NOT NULL,
  `incident_date` date NOT NULL,
  `submission_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`complaint_id`),
  UNIQUE KEY `uq_complaint_natural` (`resident_id`,`category_id`,`complaint_title`,`submission_date`),
  KEY `fk_complaint_category` (`category_id`),
  KEY `fk_complaint_staff` (`assigned_staff_id`),
  CONSTRAINT `fk_complaint_category` FOREIGN KEY (`category_id`) REFERENCES `complaint_category` (`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_complaint_resident` FOREIGN KEY (`resident_id`) REFERENCES `resident` (`resident_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_complaint_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `service_request` (
  `request_id` int unsigned NOT NULL AUTO_INCREMENT,
  `resident_id` int unsigned NOT NULL,
  `request_type_id` int unsigned NOT NULL,
  `assigned_staff_id` int unsigned DEFAULT NULL,
  `purpose` varchar(255) NOT NULL,
  `submission_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `completion_date` datetime DEFAULT NULL,
  PRIMARY KEY (`request_id`),
  UNIQUE KEY `uq_sr_natural` (`resident_id`,`request_type_id`,`submission_date`),
  KEY `fk_sr_request_type` (`request_type_id`),
  KEY `fk_sr_staff` (`assigned_staff_id`),
  CONSTRAINT `fk_sr_request_type` FOREIGN KEY (`request_type_id`) REFERENCES `request_type` (`request_type_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_resident` FOREIGN KEY (`resident_id`) REFERENCES `resident` (`resident_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_staff` FOREIGN KEY (`assigned_staff_id`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------------
-- 3. Associative & Weak History Tables
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS `complaint_respondent` (
  `complaint_id` int unsigned NOT NULL,
  `respondent_id` int unsigned NOT NULL,
  `involvement_description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`complaint_id`,`respondent_id`),
  KEY `fk_cr_respondent` (`respondent_id`),
  CONSTRAINT `fk_cr_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint` (`complaint_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cr_respondent` FOREIGN KEY (`respondent_id`) REFERENCES `respondent` (`respondent_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ASSUMPTION: Original DDL has no CHECK constraint on status.
-- ASSUMPTION: updated_by FK policy (ON DELETE / ON UPDATE) is cut off in the source screenshot;
-- assumed ON DELETE RESTRICT ON UPDATE CASCADE to protect status audit history.
CREATE TABLE IF NOT EXISTS `complaint_status_history` (
  `complaint_id` int unsigned NOT NULL,
  `history_no` int unsigned NOT NULL,
  `status` varchar(30) NOT NULL,
  `remarks` text,
  `updated_by` int unsigned NOT NULL,
  `status_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`complaint_id`,`history_no`),
  KEY `fk_csh_staff` (`updated_by`),
  CONSTRAINT `fk_csh_complaint` FOREIGN KEY (`complaint_id`) REFERENCES `complaint` (`complaint_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_csh_staff` FOREIGN KEY (`updated_by`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ASSUMPTION: Original DDL has no CHECK constraint on status.
-- ASSUMPTION: updated_by FK policy (ON DELETE / ON UPDATE) is cut off in the source screenshot;
-- assumed ON DELETE RESTRICT ON UPDATE CASCADE to protect status audit history.
CREATE TABLE IF NOT EXISTS `request_status_history` (
  `request_id` int unsigned NOT NULL,
  `history_no` int unsigned NOT NULL,
  `status` varchar(30) NOT NULL,
  `remarks` text,
  `updated_by` int unsigned NOT NULL,
  `status_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`request_id`,`history_no`),
  KEY `fk_rsh_staff` (`updated_by`),
  CONSTRAINT `fk_rsh_request` FOREIGN KEY (`request_id`) REFERENCES `service_request` (`request_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rsh_staff` FOREIGN KEY (`updated_by`) REFERENCES `barangay_staff` (`staff_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------------
-- 4. Seed Data (matching supabase_seed.sql)
-- ---------------------------------------------------------------------------

INSERT INTO `complaint_category` (`category_id`, `category_name`, `description`) VALUES
  (1, 'Noise Complaint', 'Excessive noise and loud disturbances in residential areas'),
  (2, 'Property Dispute', 'Boundary, fence, and land-use disagreements'),
  (3, 'Peace and Order', 'Public disturbances, altercations, and curfew violations'),
  (4, 'Environmental Concern', 'Improper waste disposal, clogged drainage, and sanitation issues'),
  (5, 'Public Safety', 'Broken streetlights, road hazards, and stray animal concerns'),
  (6, 'Neighbor Conflict', 'Interpersonal neighborhood disagreements and mediation requests');

INSERT INTO `barangay_staff` (`staff_id`, `first_name`, `last_name`, `position`, `contact_number`, `email`, `username`, `password_hash`, `role`) VALUES
  (1, 'Pedro', 'Santos', 'Barangay Secretary', '09270000001', 'pedro.santos@barangay.local', 'pedro_s', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000001', 'Secretary'),
  (2, 'Jose', 'Garcia', 'Kagawad - Peace & Order', '09270000002', 'jose.garcia@barangay.local', 'jose_g', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000002', 'Kagawad'),
  (3, 'Elena', 'Ramos', 'Punong Barangay', '09270000003', 'elena.ramos@barangay.local', 'elena_r', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000003', 'Admin'),
  (4, 'Lorna', 'Villanueva', 'Helpdesk Clerk', '09270000004', 'lorna.villanueva@barangay.local', 'lorna_v', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000004', 'Staff'),
  (5, 'Ramon', 'Bautista', 'Kagawad - Sanitation', '09270000005', 'ramon.bautista@barangay.local', 'ramon_b', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000005', 'Kagawad');

INSERT INTO `resident` (`resident_id`, `first_name`, `last_name`, `middle_name`, `birth_date`, `sex`, `contact_number`, `email`, `house_number`, `street`, `purok`, `registration_date`) VALUES
  (1, 'Juan', 'Dela Cruz', 'Santos', '1995-05-10', 'Male', '09171234567', 'juan.delacruz@email.com', '12', 'Mabini', '1', '2026-08-01 08:30:00'),
  (2, 'Maria', 'Santos', 'Reyes', '1998-08-15', 'Female', '09181234567', 'maria.santos@email.com', '15', 'Rizal', '2', '2026-08-02 09:00:00'),
  (3, 'Ana', 'Reyes', 'Cruz', '2000-03-20', 'Female', '09191234567', 'ana.reyes@email.com', '18', 'Bonifacio', '3', '2026-08-04 10:15:00'),
  (4, 'Rosa', 'Garcia', 'Lopez', '1989-11-02', 'Female', '09201234567', 'rosa.garcia@email.com', '21', 'Luna', '1', '2026-08-05 11:00:00'),
  (5, 'Miguel', 'Torres', 'Dela Cruz', '1992-01-25', 'Male', '09211234567', 'miguel.torres@email.com', '7', 'Del Pilar', '2', '2026-08-06 14:20:00'),
  (6, 'Clarissa', 'Mendoza', 'Aquino', '1994-07-12', 'Female', '09221234567', 'clarissa.mendoza@email.com', '33', 'Aguinaldo', '4', '2026-08-08 08:45:00'),
  (7, 'Roberto', 'Navarro', 'Bautista', '1985-04-19', 'Male', '09231234567', 'roberto.navarro@email.com', '40', 'Burgos', '5', '2026-08-10 09:30:00'),
  (8, 'Teresa', 'Castillo', 'Soriano', '1997-09-28', 'Female', '09241234567', 'teresa.castillo@email.com', '9', 'Silang', '6', '2026-08-12 13:10:00'),
  (9, 'Daniel', 'Aquino', 'Ocampo', '1990-12-03', 'Male', '09251234567', 'daniel.aquino@email.com', '52', 'Quezon', '7', '2026-08-15 15:00:00'),
  (10, 'Liza', 'Mercado', 'Pascual', '1996-02-14', 'Female', '09261234567', 'liza.mercado@email.com', '19', 'Jacinto', '3', '2026-08-18 10:05:00'),
  (11, 'Arnel', 'Dizon', 'Gomez', '1988-06-30', 'Male', '09281234567', 'arnel.dizon@email.com', '27', 'Mabini', '4', '2026-08-20 16:00:00'),
  (12, 'Maricel', 'Flores', 'Vera', '1993-10-11', 'Female', '09291234567', 'maricel.flores@email.com', '4', 'Zamora', '5', '2026-08-22 09:40:00');

INSERT INTO `respondent` (`respondent_id`, `first_name`, `last_name`, `contact_number`, `address`) VALUES
  (1, 'Mark', 'Reyes', '09170000001', 'Purok 1, Mabini St.'),
  (2, 'Ana', 'Cruz', '09170000002', 'Purok 2, Rizal St.'),
  (3, 'Carlo', 'Lim', '09170000003', 'Purok 3, Bonifacio St.'),
  (4, 'Ben', 'Flores', '09170000004', 'Purok 4, Aguinaldo St.'),
  (5, 'Nina', 'Ramos', '09170000005', 'Purok 1, Luna St.'),
  (6, 'Gerry', 'Salazar', '09170000006', 'Purok 5, Burgos St.'),
  (7, 'Paulo', 'De Leon', '09170000007', 'Purok 6, Silang St.'),
  (8, 'Hector', 'Valdez', '09170000008', 'Purok 7, Quezon Ave.');

INSERT INTO `complaint` (`complaint_id`, `resident_id`, `category_id`, `assigned_staff_id`, `complaint_title`, `complaint_description`, `incident_location`, `incident_date`, `submission_date`) VALUES
  (1, 1, 1, 1, 'Late-night videoke near Mabini corner', 'Loud videoke music continued past 11:30 PM on a weekday despite neighbor requests to lower the volume.', 'Purok 1, Mabini St.', '2026-09-03', '2026-09-04 09:10:00'),
  (2, 2, 2, 2, 'Encroaching concrete fence on lot line', 'Neighbor poured fence footings roughly half a meter inside our surveyed lot boundary.', 'Purok 2, Rizal St.', '2026-09-08', '2026-09-09 10:25:00'),
  (3, 3, 3, 2, 'Rowdy gathering at basketball court', 'Group shouting and blocking the walkway near the covered court late at night.', 'Purok 3, Bonifacio Covered Court', '2026-09-14', '2026-09-15 08:40:00'),
  (4, 4, 4, 5, 'Uncollected garbage piled by drainage', 'Commercial waste bags left beside the storm drain, causing foul odor and flies.', 'Purok 1, Luna St. corner Creek', '2026-09-19', '2026-09-20 14:00:00'),
  (5, 5, 5, 4, 'Flickering streetlight near school gate', 'Streetlight pole #14 stays off all night, leaving the pedestrian crossing dark.', 'Purok 2, Del Pilar Elementary Crossing', '2026-09-24', '2026-09-25 09:05:00'),
  (6, 6, 6, 1, 'Repeated parking blocking driveway', 'Delivery van parks across our gate every morning between 6 AM and 9 AM.', 'Purok 4, Aguinaldo St.', '2026-09-29', '2026-09-30 11:15:00'),
  (7, 7, 1, 1, 'Modified muffler revving at dawn', 'Motorcycle with open pipe muffler revs repeatedly around 4:30 AM.', 'Purok 5, Burgos St.', '2026-10-04', '2026-10-05 08:20:00'),
  (8, 8, 4, 5, 'Stagnant wastewater overflowing onto alley', 'Broken greywater pipe discharges soapy water across the shared pedestrian alley.', 'Purok 6, Silang Alley', '2026-10-09', '2026-10-10 13:30:00'),
  (9, 9, 3, 2, 'Curfew violation near sari-sari store', 'Minors lingering and playing loud speakers past midnight beside the corner store.', 'Purok 7, Quezon Ave.', '2026-10-14', '2026-10-15 09:50:00'),
  (10, 10, 2, 1, 'Overhanging mango branches damaging roof', 'Large dead branches from the adjacent lot scrape our roof sheets during wind.', 'Purok 3, Jacinto St.', '2026-10-19', '2026-10-20 15:10:00'),
  (11, 11, 5, 4, 'Open manhole cover along side street', 'Metal cover of the drainage inspection pit is cracked and partially dislodged.', 'Purok 4, Mabini Ext.', '2026-10-25', '2026-10-26 10:00:00'),
  (12, 12, 6, 2, 'Water runoff from neighbor roof gutter', 'Missing downspout directs heavy rainwater straight into our kitchen wall.', 'Purok 5, Zamora St.', '2026-10-30', '2026-10-31 11:45:00'),
  (13, 1, 4, 5, 'Burning of plastic yard waste', 'Smoke from backyard burning of plastics enters nearby bedrooms every afternoon.', 'Purok 1, Mabini Creekside', '2026-11-03', '2026-11-04 16:20:00'),
  (14, 2, 1, 4, 'Weekend band rehearsal past curfew', 'Amplified drums and guitar practice continues past 10:30 PM on Saturdays.', 'Purok 2, Rizal Interior', '2026-11-07', '2026-11-08 09:15:00'),
  (15, 4, 5, NULL, 'Unleashed aggressive dogs on walkway', 'Two large dogs roam freely along the narrow footbridge without leashes.', 'Purok 1, Luna Footbridge', '2026-11-12', '2026-11-13 10:30:00'),
  (16, 6, 3, 2, 'Heated argument at public tricycle terminal', 'Two drivers shouting and blocking commuters near the main highway corner.', 'Purok 4, Highway Terminal', '2026-11-17', '2026-11-18 14:05:00'),
  (17, 9, 2, NULL, 'Shared alley obstructed by construction sand', 'Gravel and sand pile left on half of the shared access lane for over a week.', 'Purok 7, Quezon Interior', '2026-11-21', '2026-11-22 08:50:00'),
  (18, 10, 6, NULL, 'Misunderstanding over shared water meter line', 'Dispute on monthly sub-meter reading split between two adjacent households.', 'Purok 3, Jacinto Compound', '2026-11-25', '2026-11-26 09:30:00');

INSERT INTO `complaint_respondent` (`complaint_id`, `respondent_id`, `involvement_description`) VALUES
  (1, 1, 'Homeowner hosting the late-night videoke'),
  (1, 2, 'Co-organizer operating the sound system'),
  (2, 3, 'Adjacent lot owner constructing the fence'),
  (3, 4, 'Primary participant in the court disturbance'),
  (4, 5, 'Store operator leaving waste bags by the drain'),
  (6, 4, 'Owner of the delivery van blocking the gate'),
  (7, 6, 'Rider of the motorcycle with modified muffler'),
  (8, 7, 'Household owner of the damaged greywater pipe'),
  (9, 8, 'Store owner allowing late-night loitering'),
  (10, 3, 'Owner of the lot with overhanging tree branches'),
  (12, 6, 'Adjacent homeowner with missing gutter downspout'),
  (16, 7, 'Driver involved in the terminal altercation');

INSERT INTO `complaint_status_history` (`complaint_id`, `history_no`, `status`, `remarks`, `updated_by`, `status_date`) VALUES
  (1, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-09-04 09:10:00'),
  (1, 2, 'Under Review', 'Verified address and notified tanod on duty', 1, '2026-09-04 14:00:00'),
  (1, 3, 'In Progress', 'Issued first noise ordinance reminder', 2, '2026-09-05 10:00:00'),
  (1, 4, 'Closed', 'Both parties signed compliance agreement', 1, '2026-09-07 16:30:00'),
  (2, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-09-09 10:25:00'),
  (2, 2, 'Under Review', 'Requested tax declaration and lot plan copies', 2, '2026-09-10 09:30:00'),
  (2, 3, 'In Progress', 'Lupon site inspection scheduled', 2, '2026-09-12 14:15:00'),
  (2, 4, 'Resolved', 'Boundary stakes verified and fence adjusted', 2, '2026-09-18 11:00:00'),
  (3, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-09-15 08:40:00'),
  (3, 2, 'Under Review', 'Reviewed CCTV log near covered court', 2, '2026-09-15 16:00:00'),
  (3, 3, 'Closed', 'Evening patrols increased and warning issued', 2, '2026-09-19 10:00:00'),
  (4, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-09-20 14:00:00'),
  (4, 2, 'In Progress', 'Barangay sweepers cleared drain and notified stall', 5, '2026-09-21 08:30:00'),
  (4, 3, 'Resolved', 'Drainage cleared and waste bins placed', 5, '2026-09-23 15:40:00'),
  (5, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-09-25 09:05:00'),
  (5, 2, 'Under Review', 'Logged pole #14 for utility maintenance request', 4, '2026-09-26 10:15:00'),
  (5, 3, 'Resolved', 'Bulb and ballast replaced by barangay electrician', 4, '2026-09-29 17:00:00'),
  (6, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-09-30 11:15:00'),
  (6, 2, 'In Progress', 'Mediation dialog scheduled between neighbors', 1, '2026-10-02 10:00:00'),
  (7, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-10-05 08:20:00'),
  (7, 2, 'Under Review', 'Assigned to secretary for notice delivery', 1, '2026-10-06 09:45:00'),
  (7, 3, 'Closed', 'Rider replaced muffler and settled warning', 1, '2026-10-10 14:30:00'),
  (8, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-10-10 13:30:00'),
  (8, 2, 'In Progress', 'Sanitation kagawad inspected broken pipe', 5, '2026-10-11 10:20:00'),
  (9, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-10-15 09:50:00'),
  (9, 2, 'Under Review', 'Coordinated with tanod night shift', 2, '2026-10-16 11:00:00'),
  (9, 3, 'Resolved', 'Store owner agreed to 10 PM closing curfew', 2, '2026-10-19 16:00:00'),
  (10, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-10-20 15:10:00'),
  (10, 2, 'Under Review', 'Site photo logged for trimming request', 1, '2026-10-21 10:00:00'),
  (11, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-10-26 10:00:00'),
  (11, 2, 'In Progress', 'Temporary warning barrier placed around pit', 4, '2026-10-26 15:30:00'),
  (11, 3, 'Resolved', 'New steel drainage cover installed', 4, '2026-10-30 14:00:00'),
  (12, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-10-31 11:45:00'),
  (12, 2, 'In Progress', 'First mediation session conducted', 2, '2026-11-03 10:30:00'),
  (13, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-11-04 16:20:00'),
  (13, 2, 'Under Review', 'Clean Air Act reminder drafted', 5, '2026-11-05 09:15:00'),
  (14, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-11-08 09:15:00'),
  (14, 2, 'Under Review', 'Contacted band coordinator for schedule check', 4, '2026-11-10 11:00:00'),
  (15, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-11-13 10:30:00'),
  (16, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-11-18 14:05:00'),
  (16, 2, 'In Progress', 'Drivers summoned to barangay hall', 2, '2026-11-20 10:00:00'),
  (17, 1, 'Submitted', 'Complaint received at helpdesk', 4, '2026-11-22 08:50:00'),
  (18, 1, 'Submitted', 'Complaint received at helpdesk', 1, '2026-11-26 09:30:00');

INSERT INTO `request_type` (`request_type_id`, `request_type_name`, `description`, `processing_fee`) VALUES
  (1, 'Barangay Clearance', 'General barangay clearance document', 50.00),
  (2, 'Certificate of Residency', 'Official residency certification', 30.00),
  (3, 'Certificate of Indigency', 'Indigency certification for assistance', 0.00);

INSERT INTO `service_request` (`request_id`, `resident_id`, `request_type_id`, `assigned_staff_id`, `purpose`, `submission_date`, `completion_date`) VALUES
  (1, 1, 1, 1, 'Employment requirement', '2026-10-01 09:00:00', NULL),
  (2, 2, 2, 4, 'University enrollment', '2026-10-05 10:00:00', '2026-10-07 15:30:00'),
  (3, 3, 3, 1, 'Hospital medical assistance', '2026-10-12 09:30:00', NULL),
  (4, 4, 1, 4, 'Business permit renewal', '2026-11-02 11:00:00', '2026-11-03 14:00:00'),
  (5, 5, 2, NULL, 'Bank account opening', '2026-11-20 08:45:00', NULL);

INSERT INTO `request_status_history` (`request_id`, `history_no`, `status`, `remarks`, `updated_by`, `status_date`) VALUES
  (1, 1, 'Submitted', 'Request received', 1, '2026-10-01 09:00:00'),
  (1, 2, 'Processing', 'Preparing clearance', 1, '2026-10-02 10:00:00'),
  (2, 1, 'Submitted', 'Request received', 4, '2026-10-05 10:00:00'),
  (2, 2, 'Completed', 'Certificate released', 4, '2026-10-07 15:30:00'),
  (3, 1, 'Submitted', 'Request received', 1, '2026-10-12 09:30:00'),
  (4, 1, 'Submitted', 'Request received', 4, '2026-11-02 11:00:00'),
  (4, 2, 'Completed', 'Clearance released', 4, '2026-11-03 14:00:00'),
  (5, 1, 'Submitted', 'Request received', 4, '2026-11-20 08:45:00');
