import { Router, type IRouter } from "express";
import healthRouter from "./health";
import catalogRouter from "./catalog";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import supportRouter from "./support";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(catalogRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(supportRouter);
router.use(chatRouter);

export default router;
