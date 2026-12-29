import type { Request, Response } from "express";
import { EvidenceType } from "../../../generated/prisma/enums";

import {
  createEvidence as createEvidenceService,
  getEvidenceByCase as getEvidenceByCaseService,
  getEvidenceById as getEvidenceByIdService,
  updateEvidence as updateEvidenceService,
  deleteEvidence as deleteEvidenceService,
  uploadEvidenceAssets as uploadEvidenceAssetsService,
  deleteEvidenceAsset as deleteEvidenceAssetService,
  searchEvidence as searchEvidenceService,
} from "./evidence.service";

import {
  validateCreateEvidence,
  validateUpdateEvidence,
} from "./evidence.validation";

// Determine appropriate HTTP status code.
const getErrorStatus = (message: string): number => {
  const normalizedMessage = message.toLowerCase();

  if (
    normalizedMessage.includes("not found") ||
    normalizedMessage.includes("does not exist")
  ) {
    return 404;
  }

  if (
    normalizedMessage.includes("not authorized") ||
    normalizedMessage.includes("unauthorized") ||
    normalizedMessage.includes("forbidden") ||
    normalizedMessage.includes("cannot delete") ||
    normalizedMessage.includes("cannot update")
  ) {
    return 403;
  }

  if (
    normalizedMessage.includes("invalid") ||
    normalizedMessage.includes("required") ||
    normalizedMessage.includes("unsupported")
  ) {
    return 400;
  }

  return 500;
};

// Consistent error response.
const handleError = (
  res: Response,
  error: unknown,
  fallbackMessage: string
): void => {
  const message =
    error instanceof Error ? error.message : fallbackMessage;

  res.status(getErrorStatus(message)).json({
    success: false,
    message,
  });
};

// CREATE EVIDENCE
export const createEvidence = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = validateCreateEvidence(req.body);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        errors: validation.errors,
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const evidence = await createEvidenceService(
      req.body,
      req.user.userId
    );

    res.status(201).json({
      success: true,
      message: "Evidence created successfully",
      data: evidence,
    });
  } catch (error) {
    handleError(res, error, "Failed to create evidence");
  }
};

// GET EVIDENCE BY CASE
export const getEvidenceByCase = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const caseId = req.params.caseId;

    if (typeof caseId !== "string" || !caseId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid case ID is required",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const evidence = await getEvidenceByCaseService(
      caseId,
      req.user.userId,
      req.user.role
    );

    res.status(200).json({
      success: true,
      count: evidence.length,
      data: evidence,
    });
  } catch (error) {
    handleError(res, error, "Failed to retrieve evidence");
  }
};

// GET EVIDENCE BY ID
export const getEvidenceById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const evidenceId = req.params.id;

    if (typeof evidenceId !== "string" || !evidenceId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid evidence ID is required",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const evidence = await getEvidenceByIdService(
      evidenceId,
      req.user.userId,
      req.user.role
    );

    res.status(200).json({
      success: true,
      data: evidence,
    });
  } catch (error) {
    handleError(res, error, "Failed to retrieve evidence");
  }
};

// UPDATE EVIDENCE
export const updateEvidence = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const evidenceId = req.params.id;

    if (typeof evidenceId !== "string" || !evidenceId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid evidence ID is required",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const validation = validateUpdateEvidence(req.body);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        errors: validation.errors,
      });
      return;
    }

    const evidence = await updateEvidenceService(
      evidenceId,
      req.body,
      req.user.userId,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: "Evidence updated successfully",
      data: evidence,
    });
  } catch (error) {
    handleError(res, error, "Failed to update evidence");
  }
};

// DELETE EVIDENCE
export const deleteEvidence = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const evidenceId = req.params.id;

    if (typeof evidenceId !== "string" || !evidenceId.trim()) {
      res.status(400).json({
        success: false,
        message: "Valid evidence ID is required",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    await deleteEvidenceService(
      evidenceId,
      req.user.userId,
      req.user.role
    );

    res.status(200).json({
      success: true,
      message: "Evidence deleted successfully",
    });
  } catch (error) {
    handleError(res, error, "Failed to delete evidence");
  }
};

// UPLOAD EVIDENCE ASSETS
export const uploadEvidenceAssets = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const evidenceId = req.params.id;

    if (typeof evidenceId !== "string" || !evidenceId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid evidence ID",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const files = req.files;

    if (!Array.isArray(files) || files.length === 0) {
      res.status(400).json({
        success: false,
        message: "Please upload at least one file",
      });
      return;
    }

    const assets = await uploadEvidenceAssetsService(
      evidenceId,
      files,
      req.user.userId,
      req.user.role
    );

    res.status(201).json({
      success: true,
      message: "Evidence files uploaded successfully",
      data: assets,
    });
  } catch (error) {
    handleError(res, error, "File upload failed");
  }
};

// DELETE EVIDENCE ASSET
export const deleteEvidenceAsset = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const assetId = req.params.assetId;

    if (typeof assetId !== "string" || !assetId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    const result = await deleteEvidenceAssetService(
      assetId,
      req.user.userId,
      req.user.role
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    handleError(res, error, "Asset deletion failed");
  }
};

// SEARCH EVIDENCE
export const searchEvidence = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

    // Validate evidence type against Prisma enum.
    let validatedEvidenceType: EvidenceType | undefined;

    if (req.query.evidenceType !== undefined) {
      if (typeof req.query.evidenceType !== "string") {
        res.status(400).json({
          success: false,
          message: "Evidence type must be a string",
        });
        return;
      }

      if (
        !Object.values(EvidenceType).includes(
          req.query.evidenceType as EvidenceType
        )
      ) {
        res.status(400).json({
          success: false,
          message: `Invalid evidence type. Allowed values: ${Object.values(
            EvidenceType
          ).join(", ")}`,
        });
        return;
      }

      validatedEvidenceType =
        req.query.evidenceType as EvidenceType;
    }

    // Validate importance.
    const importance =
      req.query.importance !== undefined
        ? Number(req.query.importance)
        : undefined;

    if (
      importance !== undefined &&
      (!Number.isInteger(importance) ||
        importance < 1 ||
        importance > 10)
    ) {
      res.status(400).json({
        success: false,
        message: "Importance must be an integer between 1 and 10",
      });
      return;
    }

    // Validate isLocked.
    if (
      req.query.isLocked !== undefined &&
      req.query.isLocked !== "true" &&
      req.query.isLocked !== "false"
    ) {
      res.status(400).json({
        success: false,
        message: "isLocked must be true or false",
      });
      return;
    }

    const results = await searchEvidenceService(
      req.user.userId,
      req.user.role,
      {
        caseId:
          typeof req.query.caseId === "string"
            ? req.query.caseId
            : undefined,

        evidenceType: validatedEvidenceType,

        title:
          typeof req.query.title === "string"
            ? req.query.title
            : undefined,

        importance,

        isLocked:
          req.query.isLocked !== undefined
            ? req.query.isLocked === "true"
            : undefined,
      }
    );

    res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    handleError(res, error, "Evidence search failed");
  }
};