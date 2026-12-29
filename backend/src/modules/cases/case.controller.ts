import type { Request, Response } from "express";
import * as caseService from "./case.service";

// CREATE CASE
export const createCase = async (req: Request, res: Response) => {
  try {
    const authorId = req.user?.userId;

    if (!authorId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const newCase = await caseService.createCase(req.body, authorId);

    return res.status(201).json({
      success: true,
      message: "Case created successfully",
      data: newCase,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to create case",
    });
  }
};

// GET ALL CASES
export const getAllCases = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;

    if (!userId || !role) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const cases = await caseService.getAllCases(userId, role);

    return res.status(200).json({
      success: true,
      message: "Cases retrieved successfully",
      data: cases,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Failed to retrieve cases",
    });
  }
};

// GET CASE BY ID
export const getCaseById = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const caseId = req.params.id;

    if (!userId || !role) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (typeof caseId !== "string" || !caseId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid Case ID is required",
      });
    }

    const caseFile = await caseService.getCaseById(caseId, userId, role);

    return res.status(200).json({
      success: true,
      message: "Case retrieved successfully",
      data: caseFile,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to retrieve case";

    const statusCode =
      message === "Case not found"
        ? 404
        : message.includes("permission")
          ? 403
          : 500;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// UPDATE CASE
export const updateCase = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const caseId = req.params.id;

    if (!userId || !role) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (typeof caseId !== "string" || !caseId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid Case ID is required",
      });
    }

    const updatedCase = await caseService.updateCase(
      caseId,
      userId,
      role,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Case updated successfully",
      data: updatedCase,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update case";

    const statusCode =
      message === "Case not found"
        ? 404
        : message.includes("cannot") ||
            message.includes("permission")
          ? 403
          : 400;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

// SUBMIT CASE FOR APPROVAL
export const submitCaseForApproval = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?.userId;
    const caseId = req.params.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (typeof caseId !== "string" || !caseId.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid Case ID is required",
      });
    }

    const submittedCase = await caseService.submitCaseForApproval(
      caseId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Case submitted for approval successfully",
      data: submittedCase,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit case";

    const statusCode =
      message === "Case not found"
        ? 404
        : message.includes("Only the case author")
          ? 403
          : 400;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};