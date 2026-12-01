export function mapDbError(err) {
  if (!err || !err.code) {
    return null;
  }

  // Foreign key violation
  if (err.code === "23503") {
    const constraint = err.constraint || "";
    const messages = {
      fk_complaint_resident: "Selected resident does not exist",
      fk_complaint_category: "Selected complaint category does not exist",
      fk_complaint_staff: "Selected assigned staff member does not exist",
      fk_csh_staff: "Selected receiving/updating staff member does not exist",
    };
    return {
      status: 400,
      body: {
        error: "Please fix the highlighted fields",
        errors: [messages[constraint] || "Referenced record does not exist"],
      },
    };
  }

  // Unique constraint violation
  if (err.code === "23505") {
    return {
      status: 400,
      body: {
        error: "Please fix the highlighted fields",
        errors: ["Duplicate complaint: a matching record already exists"],
      },
    };
  }

  // Check constraint or invalid text representation
  if (err.code === "23514" || err.code === "22P02") {
    return {
      status: 400,
      body: {
        error: "Please fix the highlighted fields",
        errors: ["Invalid field value provided"],
      },
    };
  }

  return null;
}
