import { Difficulty } from "../../../generated/prisma/enums";

export interface CreateCaseInput {
  title: string;
  description?: string;
  crimeType: string;
  location: string;
  incidentDate: string;
  difficulty: Difficulty;
}

export const validateCreateCase = (data: CreateCaseInput) => {
  if (!data.title?.trim()) {
    throw new Error("Case title is required");
  }

  if (!data.crimeType?.trim()) {
    throw new Error("Crime type is required");
  }

  if (!data.location?.trim()) {
    throw new Error("Location is required");
  }

  if (!data.incidentDate) {
    throw new Error("Incident date is required");
  }

  if (Number.isNaN(Date.parse(data.incidentDate))) {
    throw new Error("Invalid incident date");
  }

  const validDifficulties = Object.values(Difficulty);

  if (!validDifficulties.includes(data.difficulty)) {
    throw new Error("Invalid difficulty level");
  }

  if (data.description && data.description.length > 10000) {
    throw new Error("Description cannot exceed 10000 characters");
  }
};

export const validateUpdateCase = (data: Partial<CreateCaseInput>) => {
  if (data.title !== undefined && !data.title.trim()) {
    throw new Error("Case title cannot be empty");
  }

  if (data.crimeType !== undefined && !data.crimeType.trim()) {
    throw new Error("Crime type cannot be empty");
  }

  if (data.location !== undefined && !data.location.trim()) {
    throw new Error("Location cannot be empty");
  }

  if (
    data.incidentDate !== undefined &&
    Number.isNaN(Date.parse(data.incidentDate))
  ) {
    throw new Error("Invalid incident date");
  }

  if (data.difficulty !== undefined &&
      !Object.values(Difficulty).includes(data.difficulty)) {
    throw new Error("Invalid difficulty level");
  }

  if (data.description && data.description.length > 10000) {
    throw new Error("Description cannot exceed 10000 characters");
  }
};