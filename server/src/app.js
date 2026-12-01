import express from "express";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";
import complaintRoutes from "./routes/complaintRoutes.js";
import lookupRoutes from "./routes/lookupRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/complaints", complaintRoutes);
app.use("/api", lookupRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use(errorHandler);

export default app;
