import { Router, type IRouter } from "express";
import healthRouter from "./health";
import shopRouter from "./shop";
import cartRouter from "./cart";
import labsRouter from "./labs";
import ordersRouter from "./orders";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/shop", shopRouter);
router.use(cartRouter);
router.use("/labs", labsRouter);
router.use(ordersRouter);

export default router;
