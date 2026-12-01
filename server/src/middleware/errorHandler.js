export function errorHandler(err, _req, res, _next) {
  console.error(err);
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload", errors: ["Request body must be valid JSON"] });
  }
  return res.status(500).json({ error: "Something went wrong" });
}
