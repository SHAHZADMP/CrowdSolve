import { EvidenceType } from "../../../generated/prisma/enums";

export interface CreateEvidenceInput {
  caseId: string;
  title: string;
  description?: string;
  evidenceType: EvidenceType;
  importance?: number;
  isLocked?: boolean;
  forensicDetails?: string;
  tags?: string[];
}

export const validateCreateEvidence = (
  data: unknown
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data || typeof data !== "object") {
    return {
      valid: false,
      errors: ["Request body must be an object"],
    };
  }

  const input = data as Record<string, unknown>;

  if (typeof input.caseId !== "string" || !input.caseId.trim()) {
    errors.push("Valid caseId is required");
  }

  if (typeof input.title !== "string" || !input.title.trim()) {
    errors.push("Evidence title is required");
  }

  if (
    typeof input.evidenceType !== "string" ||
    !Object.values(EvidenceType).includes(
      input.evidenceType as EvidenceType
    )
  ) {
    errors.push("Invalid evidence type");
  }

  if (
    input.importance !== undefined &&
    (!Number.isInteger(input.importance) ||
      (input.importance as number) < 1 ||
      (input.importance as number) > 10)
  ) {
    errors.push("Importance must be an integer between 1 and 10");
  }

  if (
    input.isLocked !== undefined &&
    typeof input.isLocked !== "boolean"
  ) {
    errors.push("isLocked must be a boolean");
  }

  if (
    input.tags !== undefined &&
    (!Array.isArray(input.tags) ||
      !input.tags.every((tag) => typeof tag === "string"))
  ) {
    errors.push("Tags must be an array of strings");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};
export const validateUpdateEvidence = (
  data: unknown
): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return {
      valid: false,
      errors: ["Request body must be an object"],
    };
  }

  const input = data as Record<string, unknown>;

  if (Object.keys(input).length === 0) {
    errors.push("At least one field must be provided");
  }

  if (
    input.title !== undefined &&
    (typeof input.title !== "string" || !input.title.trim())
  ) {
    errors.push("Title must be a non-empty string");
  }

  if (
    input.evidenceType !== undefined &&
    (typeof input.evidenceType !== "string" ||
      !Object.values(EvidenceType).includes(
        input.evidenceType as EvidenceType
      ))
  ) {
    errors.push("Invalid evidence type");
  }

  if (
    input.importance !== undefined &&
    (!Number.isInteger(input.importance) ||
      (input.importance as number) < 1 ||
      (input.importance as number) > 10)
  ) {
    errors.push("Importance must be an integer between 1 and 10");
  }

  if (
    input.isLocked !== undefined &&
    typeof input.isLocked !== "boolean"
  ) {
    errors.push("isLocked must be a boolean");
  }

  if (
    input.tags !== undefined &&
    (!Array.isArray(input.tags) ||
      !input.tags.every((tag) => typeof tag === "string"))
  ) {
    errors.push("Tags must be an array of strings");
  }

  for (const field of ["description", "forensicDetails"]) {
    if (
      input[field] !== undefined &&
      typeof input[field] !== "string"
    ) {
      errors.push(`${field} must be a string`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};