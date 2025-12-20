import { Router } from "express";
import {
  analysisOverview,
  analysisMonthlyTrends,
  userFilter,
  find_user,
} from "../controllers/analytics.controllers.js";

const router = Router();

router.get("/overview", analysisOverview);
router.get("/show_trends", analysisMonthlyTrends);
router.get("/top_users", userFilter);
router.post("/find", find_user);

export default router;
