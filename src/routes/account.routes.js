import express from "express";
import { createAccount, getAllAccounts, myAccounts } from "../controllers/account.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { allowRoles } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { createAccountSchema } from "../validations/account.validation.js";

const router = express.Router();

router.post("/", protect, validate(createAccountSchema), createAccount);
router.get("/my", protect, myAccounts);
router.get("/admin/all", protect, allowRoles("admin"), getAllAccounts);

export default router;
