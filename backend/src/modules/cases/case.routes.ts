import { Router } from "express";
import * as caseController from "./case.controller";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { UserRole } from "../../../generated/prisma/enums";

const router = Router();

// All case routes require authentication
router.use(authenticate);

// Create case – Investigator and Admin
router.post(
  "/",
  authorize(UserRole.INVESTIGATOR, UserRole.ADMIN),
  caseController.createCase
);

// Get all cases
router.get("/", caseController.getAllCases);

// Get case by ID
router.get("/:id", caseController.getCaseById);

// Update case – Investigator and Admin
router.put(
  "/:id",
  authorize(UserRole.INVESTIGATOR, UserRole.ADMIN),
  caseController.updateCase
);

// Submit case for approval – Investigator
router.patch(
  "/:id/submit",
  authorize(UserRole.INVESTIGATOR),
  caseController.submitCaseForApproval
);

export default router;