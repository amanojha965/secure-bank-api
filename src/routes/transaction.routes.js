import express from "express";
import { depositMoney, myTransactionHistory, transferMoney, withdrawMoney } from "../controllers/transaction.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { depositSchema, transferSchema, withdrawSchema } from "../validations/transaction.validation.js";

const router = express.Router();

router.post("/deposit", protect, validate(depositSchema), depositMoney);
router.post("/withdraw", protect, validate(withdrawSchema), withdrawMoney);
router.post("/transfer", protect, validate(transferSchema), transferMoney);
router.get("/my-history", protect, myTransactionHistory);

export default router;
