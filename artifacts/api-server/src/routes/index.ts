import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import recommendationsRouter from "./recommendations";
import propertiesRouter from "./properties";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(recommendationsRouter);
router.use(propertiesRouter);
router.use(dashboardRouter);

export default router;
