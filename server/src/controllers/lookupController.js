import { pool } from "../config/db.js";
import { ALLOWED_STATUSES } from "../validators/complaintValidator.js";

export async function getCategories(_req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT category_id, category_name
       FROM complaint_category
       ORDER BY category_name ASC`
    );
    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getResidents(_req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT resident_id,
              CONCAT(first_name, ' ', last_name) AS full_name,
              purok
       FROM resident
       ORDER BY last_name ASC, first_name ASC`
    );
    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

export async function getStaff(_req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT staff_id,
              CONCAT(first_name, ' ', last_name) AS full_name,
              position
       FROM barangay_staff
       ORDER BY last_name ASC, first_name ASC`
    );
    return res.status(200).json(rows);
  } catch (err) {
    return next(err);
  }
}

export function getStatuses(_req, res) {
  return res.status(200).json(ALLOWED_STATUSES);
}
