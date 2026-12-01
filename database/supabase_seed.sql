-- Barangay Helpdesk – PostgreSQL Seed Data (for Supabase)
-- Run supabase_schema.sql first on an empty database.

-- 1. Complaint Categories (6 rows)
INSERT INTO complaint_category (category_id, category_name, description) VALUES
  (1, 'Noise Complaint', 'Excessive noise and loud disturbances in residential areas'),
  (2, 'Property Dispute', 'Boundary, fence, and land-use disagreements'),
  (3, 'Peace and Order', 'Public disturbances, altercations, and curfew violations'),
  (4, 'Environmental Concern', 'Improper waste disposal, clogged drainage, and sanitation issues'),
  (5, 'Public Safety', 'Broken streetlights, road hazards, and stray animal concerns'),
  (6, 'Neighbor Conflict', 'Interpersonal neighborhood disagreements and mediation requests');

-- 2. Barangay Staff (5 rows; throwaway placeholder hashes — not used for login)
INSERT INTO barangay_staff (staff_id, first_name, last_name, position, contact_number, email, username, password_hash, role) VALUES
  (1, 'Pedro', 'Santos', 'Barangay Secretary', '09270000001', 'pedro.santos@barangay.local', 'pedro_s', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000001', 'Secretary'),
  (2, 'Jose', 'Garcia', 'Kagawad - Peace & Order', '09270000002', 'jose.garcia@barangay.local', 'jose_g', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000002', 'Kagawad'),
  (3, 'Elena', 'Ramos', 'Punong Barangay', '09270000003', 'elena.ramos@barangay.local', 'elena_r', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000003', 'Admin'),
  (4, 'Lorna', 'Villanueva', 'Helpdesk Clerk', '09270000004', 'lorna.villanueva@barangay.local', 'lorna_v', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000004', 'Staff'),
  (5, 'Ramon', 'Bautista', 'Kagawad - Sanitation', '09270000005', 'ramon.bautista@barangay.local', 'ramon_b', '$2b$10$DemoSeedOnlyPlaceholderHashValue000000000000000000005', 'Kagawad');

-- 3. Residents (12 rows, Philippine 09XXXXXXXXX numbers, puroks 1-7)
INSERT INTO resident (resident_id, first_name, last_name, middle_name, birth_date, sex, contact_number, email, house_number, street, purok, registration_date) VALUES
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

-- 4. Respondents (8 rows)
INSERT INTO respondent (respondent_id, first_name, last_name, contact_number, address) VALUES
  (1, 'Mark', 'Reyes', '09170000001', 'Purok 1, Mabini St.'),
  (2, 'Ana', 'Cruz', '09170000002', 'Purok 2, Rizal St.'),
  (3, 'Carlo', 'Lim', '09170000003', 'Purok 3, Bonifacio St.'),
  (4, 'Ben', 'Flores', '09170000004', 'Purok 4, Aguinaldo St.'),
  (5, 'Nina', 'Ramos', '09170000005', 'Purok 1, Luna St.'),
  (6, 'Gerry', 'Salazar', '09170000006', 'Purok 5, Burgos St.'),
  (7, 'Paulo', 'De Leon', '09170000007', 'Purok 6, Silang St.'),
  (8, 'Hector', 'Valdez', '09170000008', 'Purok 7, Quezon Ave.');

-- 5. Complaints (18 rows across all 6 categories, ~3 months, some unassigned)
INSERT INTO complaint (complaint_id, resident_id, category_id, assigned_staff_id, complaint_title, complaint_description, incident_location, incident_date, submission_date) VALUES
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

-- 6. Complaint-Respondent Links (Complaint 1 has 2 respondents; Complaints 5, 11, 13, 14, 15, 17, 18 have none)
INSERT INTO complaint_respondent (complaint_id, respondent_id, involvement_description) VALUES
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

-- 7. Complaint Status History (1-4 rows per complaint, history_no from 1, covering all 5 statuses)
INSERT INTO complaint_status_history (complaint_id, history_no, status, remarks, updated_by, status_date) VALUES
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

-- 8. Out-of-scope Request Tables (lightly seeded: 3 request types, 5 service requests)
INSERT INTO request_type (request_type_id, request_type_name, description, processing_fee) VALUES
  (1, 'Barangay Clearance', 'General barangay clearance document', 50.00),
  (2, 'Certificate of Residency', 'Official residency certification', 30.00),
  (3, 'Certificate of Indigency', 'Indigency certification for assistance', 0.00);

INSERT INTO service_request (request_id, resident_id, request_type_id, assigned_staff_id, purpose, submission_date, completion_date) VALUES
  (1, 1, 1, 1, 'Employment requirement', '2026-10-01 09:00:00', NULL),
  (2, 2, 2, 4, 'University enrollment', '2026-10-05 10:00:00', '2026-10-07 15:30:00'),
  (3, 3, 3, 1, 'Hospital medical assistance', '2026-10-12 09:30:00', NULL),
  (4, 4, 1, 4, 'Business permit renewal', '2026-11-02 11:00:00', '2026-11-03 14:00:00'),
  (5, 5, 2, NULL, 'Bank account opening', '2026-11-20 08:45:00', NULL);

INSERT INTO request_status_history (request_id, history_no, status, remarks, updated_by, status_date) VALUES
  (1, 1, 'Submitted', 'Request received', 1, '2026-10-01 09:00:00'),
  (1, 2, 'Processing', 'Preparing clearance', 1, '2026-10-02 10:00:00'),
  (2, 1, 'Submitted', 'Request received', 4, '2026-10-05 10:00:00'),
  (2, 2, 'Completed', 'Certificate released', 4, '2026-10-07 15:30:00'),
  (3, 1, 'Submitted', 'Request received', 1, '2026-10-12 09:30:00'),
  (4, 1, 'Submitted', 'Request received', 4, '2026-11-02 11:00:00'),
  (4, 2, 'Completed', 'Clearance released', 4, '2026-11-03 14:00:00'),
  (5, 1, 'Submitted', 'Request received', 4, '2026-11-20 08:45:00');

-- 9. Reset every PostgreSQL SERIAL sequence after explicit-ID inserts
SELECT setval(pg_get_serial_sequence('resident', 'resident_id'),
              (SELECT COALESCE(MAX(resident_id), 1) FROM resident));
SELECT setval(pg_get_serial_sequence('barangay_staff', 'staff_id'),
              (SELECT COALESCE(MAX(staff_id), 1) FROM barangay_staff));
SELECT setval(pg_get_serial_sequence('complaint_category', 'category_id'),
              (SELECT COALESCE(MAX(category_id), 1) FROM complaint_category));
SELECT setval(pg_get_serial_sequence('complaint', 'complaint_id'),
              (SELECT COALESCE(MAX(complaint_id), 1) FROM complaint));
SELECT setval(pg_get_serial_sequence('respondent', 'respondent_id'),
              (SELECT COALESCE(MAX(respondent_id), 1) FROM respondent));
SELECT setval(pg_get_serial_sequence('request_type', 'request_type_id'),
              (SELECT COALESCE(MAX(request_type_id), 1) FROM request_type));
SELECT setval(pg_get_serial_sequence('service_request', 'request_id'),
              (SELECT COALESCE(MAX(request_id), 1) FROM service_request));
