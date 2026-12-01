export function validateId(req, res, next) {
  const { id } = req.params;
  if (!/^[1-9]\d*$/.test(String(id ?? ""))) {
    return res.status(400).json({
      error: "Please fix the highlighted fields",
      errors: ["Complaint ID must be a positive whole number"],
    });
  }
  return next();
}
