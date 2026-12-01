import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import {
  createComplaint,
  deleteComplaint,
  getComplaintById,
  listComplaints,
  updateComplaint,
} from "../controllers/complaintController.js";

const router = Router();

router.get("/", listComplaints);
router.get("/:id", validateId, getComplaintById);
router.post("/", createComplaint);
router.put("/:id", validateId, updateComplaint);
router.delete("/:id", validateId, deleteComplaint);

export default router;
