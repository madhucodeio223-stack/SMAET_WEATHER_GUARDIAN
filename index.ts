import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import weatherRouter from "./weather";
import usersRouter from "./users";
import notificationsRouter from "./notifications";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(weatherRouter);
router.use(usersRouter);
router.use(notificationsRouter);
router.use(adminRouter);

export default router;
