import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import complaintsRouter from "./complaints.js";
import analyticsRouter from "./analytics.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(complaintsRouter);
router.use(analyticsRouter);

export default router;
