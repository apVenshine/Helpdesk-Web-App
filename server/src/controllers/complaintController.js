import { pool } from "../config/db.js";
import { mapDbError } from "../utils/dbErrors.js";
import {
  ALLOWED_STATUSES,
  sanitizeComplaintPayload,
  validateComplaint,
} from "../validators/complaintValidator.js";

async function fetchComplaintDetail(dbClient, complaintId) {
  const { rows } = await dbClient.query(
    `SELECT
       c.complaint_id,
       c.complaint_title,
       c.complaint_description,
       c.incident_location,
       TO_CHAR(c.incident_date, 'YYYY-MM-DD') AS incident_date,
       c.submission_date,
       c.category_id,
       cc.category_name,
       c.resident_id,
       CONCAT(r.first_name, ' ', r.last_name) AS resident_name,
       c.assigned_staff_id,
       CASE
         WHEN bs.staff_id IS NOT NULL THEN CONCAT(bs.first_name, ' ', bs.last_name)
         ELSE NULL
       END AS assigned_staff_name,
       COALESCE(s.status, 'Submitted') AS current_status
     FROM complaint c
     JOIN complaint_category cc ON cc.category_id = c.category_id
     JOIN resident r ON r.resident_id = c.resident_id
     LEFT JOIN barangay_staff bs ON bs.staff_id = c.assigned_staff_id
     LEFT JOIN LATERAL (
       SELECT h.status
       FROM complaint_status_history h
       WHERE h.complaint_id = c.complaint_id
       ORDER BY h.history_no DESC
       LIMIT 1
     ) s ON true
     WHERE c.complaint_id = $1`,
    [complaintId]
  );

  if (rows.length === 0) {
    return null;
  }

  const respondentsRes = await dbClient.query(
    `SELECT
       resp.respondent_id,
       CONCAT(resp.first_name, ' ', resp.last_name) AS respondent_name,
       resp.contact_number,
       resp.address,
       cr.involvement_description
     FROM complaint_respondent cr
     JOIN respondent resp ON resp.respondent_id = cr.respondent_id
     WHERE cr.complaint_id = $1
     ORDER BY resp.last_name ASC, resp.first_name ASC`,
    [complaintId]
  );

  const historyRes = await dbClient.query(
    `SELECT
       h.history_no,
       h.status,
       h.remarks,
       h.updated_by,
       CONCAT(bs.first_name, ' ', bs.last_name) AS updated_by_name,
       h.status_date
     FROM complaint_status_history h
     JOIN barangay_staff bs ON bs.staff_id = h.updated_by
     WHERE h.complaint_id = $1
     ORDER BY h.history_no ASC`,
    [complaintId]
  );

  return {
    ...rows[0],
    respondents: respondentsRes.rows,
    history: historyRes.rows,
  };
}

export async function listComplaints(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const categoryId =
      typeof req.query.category_id === "string" ? req.query.category_id.trim() : "";
    const status = typeof req.query.status === "string" ? req.query.status.trim() : "";

    const queryErrors = [];
    if (categoryId !== "" && !/^[1-9]\d*$/.test(categoryId)) {
      queryErrors.push("category_id filter must be a positive whole number");
    }
    if (status !== "" && !ALLOWED_STATUSES.includes(status)) {
      queryErrors.push(`status filter must be one of: ${ALLOWED_STATUSES.join(", ")}`);
    }
    if (queryErrors.length > 0) {
      return res.status(400).json({
        error: "Please fix the highlighted fields",
        errors: queryErrors,
      });
    }

    const { rows } = await pool.query(
      `SELECT
         c.complaint_id,
         c.complaint_title,
         c.incident_location,
         TO_CHAR(c.incident_date, 'YYYY-MM-DD') AS incident_date,
         c.submission_date,
         c.category_id,
         cc.category_name,
         c.resident_id,
         CONCAT(r.first_name, ' ', r.last_name) AS resident_name,
         c.assigned_staff_id,
         CASE
           WHEN bs.staff_id IS NOT NULL THEN CONCAT(bs.first_name, ' ', bs.last_name)
           ELSE NULL
         END AS assigned_staff_name,
         COALESCE(s.status, 'Submitted') AS current_status
       FROM complaint c
       JOIN complaint_category cc ON cc.category_id = c.category_id
       JOIN resident r ON r.resident_id = c.resident_id
       LEFT JOIN barangay_staff bs ON bs.staff_id = c.assigned_staff_id
       LEFT JOIN LATERAL (
         SELECT h.status
         FROM complaint_status_history h
         WHERE h.complaint_id = c.complaint_id
         ORDER BY h.history_no DESC
         LIMIT 1
       ) s ON true
       WHERE ($1::text = ''
              OR c.complaint_title ILIKE '%' || $1 || '%'
              OR c.complaint_description ILIKE '%' || $1 || '%'
              OR c.incident_location ILIKE '%' || $1 || '%'
              OR cc.category_name ILIKE '%' || $1 || '%'
              OR CONCAT(r.first_name, ' ', r.last_name) ILIKE '%' || $1 || '%')
         AND ($2::int IS NULL OR c.category_id = $2)
         AND ($3::text = '' OR COALESCE(s.status, 'Submitted') = $3)
       ORDER BY c.submission_date DESC, c.complaint_id DESC`,
      [q, categoryId !== "" ? Number(categoryId) : null, status]
    );
    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getComplaintById(req, res, next) {
  try {
    const complaint = await fetchComplaintDetail(pool, Number(req.params.id));
    if (!complaint) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    return res.status(200).json(complaint);
  } catch (err) {
    return next(err);
  }
}

export async function createComplaint(req, res, next) {
  const errors = validateComplaint(req.body, "create");
  if (errors.length > 0) {
    return res.status(400).json({
      error: "Please fix the highlighted fields",
      errors,
    });
  }

  const data = sanitizeComplaintPayload(req.body);
  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");

    const insertRes = await client.query(
      `INSERT INTO complaint (
         resident_id,
         category_id,
         assigned_staff_id,
         complaint_title,
         complaint_description,
         incident_location,
         incident_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.resident_id,
        data.category_id,
        data.assigned_staff_id,
        data.complaint_title,
        data.complaint_description,
        data.incident_location,
        data.incident_date,
      ]
    );

    const newId = insertRes.rows[0].complaint_id;

    await client.query(
      `INSERT INTO complaint_status_history (
         complaint_id,
         history_no,
         status,
         remarks,
         updated_by
       )
       VALUES ($1, 1, 'Submitted', 'Complaint received', $2)`,
      [newId, data.received_by]
    );

    await client.query("COMMIT");

    const fullComplaint = await fetchComplaintDetail(client, newId);
    return res.status(201).json(fullComplaint);
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    const mapped = mapDbError(err);
    if (mapped) {
      return res.status(mapped.status).json(mapped.body);
    }
    return next(err);
  } finally {
    if (client) {
      client.release();
    }
  }
}

export async function updateComplaint(req, res, next) {
  const errors = validateComplaint(req.body, "update");
  if (errors.length > 0) {
    return res.status(400).json({
      error: "Please fix the highlighted fields",
      errors,
    });
  }

  const complaintId = Number(req.params.id);
  const data = sanitizeComplaintPayload(req.body);
  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");

    const updateRes = await client.query(
      `UPDATE complaint
       SET resident_id = $1,
           category_id = $2,
           assigned_staff_id = $3,
           complaint_title = $4,
           complaint_description = $5,
           incident_location = $6,
           incident_date = $7
       WHERE complaint_id = $8
       RETURNING *`,
      [
        data.resident_id,
        data.category_id,
        data.assigned_staff_id,
        data.complaint_title,
        data.complaint_description,
        data.incident_location,
        data.incident_date,
        complaintId,
      ]
    );

    if (updateRes.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Complaint not found" });
    }

    if (data.status && data.updated_by) {
      const latestRes = await client.query(
        `SELECT status, history_no
         FROM complaint_status_history
         WHERE complaint_id = $1
         ORDER BY history_no DESC
         LIMIT 1`,
        [complaintId]
      );
      const latestStatus = latestRes.rows[0]?.status || null;
      if (data.status !== latestStatus) {
        const nextNoRes = await client.query(
          `SELECT COALESCE(MAX(history_no), 0) + 1 AS next_no
           FROM complaint_status_history
           WHERE complaint_id = $1`,
          [complaintId]
        );
        const nextNo = Number(nextNoRes.rows[0].next_no);

        await client.query(
          `INSERT INTO complaint_status_history (
             complaint_id,
             history_no,
             status,
             remarks,
             updated_by
           )
           VALUES ($1, $2, $3, $4, $5)`,
          [complaintId, nextNo, data.status, data.remarks, data.updated_by]
        );
      }
    }

    await client.query("COMMIT");

    const updated = await fetchComplaintDetail(client, complaintId);
    return res.status(200).json(updated);
  } catch (err) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    const mapped = mapDbError(err);
    if (mapped) {
      return res.status(mapped.status).json(mapped.body);
    }
    return next(err);
  } finally {
    if (client) {
      client.release();
    }
  }
}

export async function deleteComplaint(req, res, next) {
  try {
    const result = await pool.query(
      "DELETE FROM complaint WHERE complaint_id = $1",
      [Number(req.params.id)]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
}
