import { Router } from "express";
import {
  createEvidence,
  getEvidenceByCase,
  getEvidenceById,
  updateEvidence,
  deleteEvidence,
} from "./evidence.controller";
import { authenticate } from "../../middleware/auth.middleware";
import { uploadEvidenceAssets } from "./evidence.controller";
import { uploadEvidenceFiles } from "../../middleware/upload.middleware";
import { deleteEvidenceAsset } from "./evidence.controller";
import { searchEvidence } from "./evidence.controller";

const router = Router();

// All evidence routes require authentication
router.use(authenticate);

// Create evidence
router.post("/", createEvidence);

// Get all evidence belonging to a case
router.get("/case/:caseId", getEvidenceByCase);

router.post(
  "/:id/assets",
  uploadEvidenceFiles.array("files", 10),
  uploadEvidenceAssets
);

router.delete("/assets/:assetId", deleteEvidenceAsset);

router.get("/search", searchEvidence);

// Get one evidence record
router.get("/:id", getEvidenceById);

// Update evidence
router.put("/:id", updateEvidence);

// Delete evidence
router.delete("/:id", deleteEvidence);

export default router;