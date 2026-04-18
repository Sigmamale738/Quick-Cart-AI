import { Router, type IRouter } from "express";
import healthRouter from "./health";
import groceryRouter from "./grocery";

const router: IRouter = Router();

router.use(healthRouter);
router.use(groceryRouter);

export default router;
