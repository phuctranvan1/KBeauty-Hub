import { Router, type IRouter } from "express";
import healthRouter from "./health";
import catalogRouter from "./catalog";
import cartRouter from "./cart";
import ordersRouter from "./orders";
import supportRouter from "./support";
import chatRouter from "./chat";
import wishlistRouter from "./wishlist";
import loyaltyRouter from "./loyalty";
import quizRouter from "./quiz";
import reviewsRouter from "./reviews";

const router: IRouter = Router();

router.use(healthRouter);
router.use(catalogRouter);
router.use(cartRouter);
router.use(ordersRouter);
router.use(supportRouter);
router.use(chatRouter);
router.use(wishlistRouter);
router.use(loyaltyRouter);
router.use(quizRouter);
router.use(reviewsRouter);

export default router;
