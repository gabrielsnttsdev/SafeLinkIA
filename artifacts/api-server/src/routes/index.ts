import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import analysisRouter from "./analysis";
import usersRouter from "./users";
import adminRouter from "./admin";
import threatsRouter from "./threats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(analysisRouter);
router.use(usersRouter);
router.use(adminRouter);
router.use(threatsRouter);

export default router;
