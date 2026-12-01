import { Router } from "express";
import {
  getCategories,
  getResidents,
  getStaff,
  getStatuses,
} from "../controllers/lookupController.js";

const router = Router();

router.get("/categories", getCategories);
router.get("/residents", getResidents);
router.get("/staff", getStaff);
router.get("/statuses", getStatuses);

export default router;
