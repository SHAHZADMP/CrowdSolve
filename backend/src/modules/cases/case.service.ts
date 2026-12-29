import { CaseStatus, UserRole } from "../../../generated/prisma/enums";
import { prisma } from "../../config/prisma";
import type { CreateCaseInput } from "./case.validation";
import {
  validateCreateCase,
  validateUpdateCase,
} from "./case.validation";

// CREATE CASE
export const createCase = async (
  data: CreateCaseInput,
  authorId: string
) => {
  validateCreateCase(data);

  return prisma.caseFile.create({
    data: {
      title: data.title.trim(),
      description: data.description?.trim(),
      crimeType: data.crimeType.trim(),
      location: data.location.trim(),
      incidentDate: new Date(data.incidentDate),
      difficulty: data.difficulty,
      authorId,
      status: CaseStatus.DRAFT,

      versions: {
        create: {
          versionNumber: 1,
          createdBy: authorId,
          changeDescription: "Initial case creation",
        },
      },
    },
    select: {
      caseId: true,
      title: true,
      description: true,
      crimeType: true,
      location: true,
      incidentDate: true,
      difficulty: true,
      status: true,
      version: true,
      authorId: true,
    },
  });
};

// GET ALL CASES
export const getAllCases = async (
  userId: string,
  role: UserRole
) => {
  const where =
    role === UserRole.ADMIN
      ? {}
      : role === UserRole.INVESTIGATOR
        ? { authorId: userId }
        : {
            status: {
              in: [CaseStatus.PUBLISHED, CaseStatus.SOLVED],
            },
          };

  return prisma.caseFile.findMany({
    where,
    orderBy: { incidentDate: "desc" },
    select: {
      caseId: true,
      title: true,
      description: true,
      crimeType: true,
      location: true,
      incidentDate: true,
      difficulty: true,
      status: true,
      priorityScore: true,
      priorityLevel: true,
      priorityReason: true,
      version: true,
      authorId: true,
    },
  });
};

// GET CASE BY ID
export const getCaseById = async (
  caseId: string,
  userId: string,
  role: UserRole
) => {
  const caseFile = await prisma.caseFile.findUnique({
    where: { caseId },
    include: {
      people: {
        include: {
          suspect: true,
          victim: true,
          witness: true,
        },
      },
      evidence: true,
      crimeScene: {
        include: {
          hotspots: {
            include: {
              evidence: true,
            },
          },
        },
      },
      timeline: true,
      articles: true,
    },
  });

  if (!caseFile) {
    throw new Error("Case not found");
  }

  // Detective players can only view published or solved cases.
  if (
    role === UserRole.DETECTIVE_PLAYER &&
    caseFile.status !== CaseStatus.PUBLISHED &&
    caseFile.status !== CaseStatus.SOLVED
  ) {
    throw new Error("You do not have permission to view this case");
  }

  // Investigators can view their own cases and published/solved cases.
  if (
    role === UserRole.INVESTIGATOR &&
    caseFile.authorId !== userId &&
    caseFile.status !== CaseStatus.PUBLISHED &&
    caseFile.status !== CaseStatus.SOLVED
  ) {
    throw new Error("You do not have permission to view this case");
  }

  // Never expose the stored culprit information to players.
  if (role === UserRole.DETECTIVE_PLAYER) {
    const {
      groundTruthSuspectId: _groundTruthSuspectId,
      ...safeCase
    } = caseFile;

    return {
      ...safeCase,

      people: safeCase.people.map(({ suspect, ...person }) => ({
        ...person,

        suspect: suspect
          ? {
              suspectId: suspect.suspectId,
              motive: suspect.motive,
              alibi: suspect.alibi,
              riskLevel: suspect.riskLevel,
              transcript: suspect.transcript,
            }
          : null,
      })),
    };
  }

  return caseFile;
};

// UPDATE CASE
export const updateCase = async (
  caseId: string,
  userId: string,
  role: UserRole,
  data: Partial<CreateCaseInput>
) => {
  validateUpdateCase(data);

  const existingCase = await prisma.caseFile.findUnique({
    where: { caseId },
  });

  if (!existingCase) {
    throw new Error("Case not found");
  }

  if (
    role !== UserRole.ADMIN &&
    existingCase.authorId !== userId
  ) {
    throw new Error("You cannot edit this case");
  }

  if (
    existingCase.status === CaseStatus.PUBLISHED ||
    existingCase.status === CaseStatus.SOLVED
  ) {
    throw new Error("Published or solved cases cannot be edited");
  }

  return prisma.$transaction(async (tx) => {
    const updatedCase = await tx.caseFile.update({
      where: { caseId },
      data: {
        ...(data.title !== undefined && {
          title: data.title.trim(),
        }),

        ...(data.description !== undefined && {
          description: data.description.trim(),
        }),

        ...(data.crimeType !== undefined && {
          crimeType: data.crimeType.trim(),
        }),

        ...(data.location !== undefined && {
          location: data.location.trim(),
        }),

        ...(data.incidentDate !== undefined && {
          incidentDate: new Date(data.incidentDate),
        }),

        ...(data.difficulty !== undefined && {
          difficulty: data.difficulty,
        }),

        version: { increment: 1 },
      },
    });

    await tx.caseVersion.create({
      data: {
        caseId,
        versionNumber: updatedCase.version,
        createdBy: userId,
        changeDescription: "Case details updated",
      },
    });

    return updatedCase;
  });
};

// SUBMIT CASE FOR APPROVAL
export const submitCaseForApproval = async (
  caseId: string,
  userId: string
) => {
  const existingCase = await prisma.caseFile.findUnique({
    where: { caseId },
  });

  if (!existingCase) {
    throw new Error("Case not found");
  }

  if (existingCase.authorId !== userId) {
    throw new Error("Only the case author can submit this case");
  }

  if (existingCase.status !== CaseStatus.DRAFT) {
    throw new Error("Only draft cases can be submitted");
  }

  return prisma.caseFile.update({
    where: { caseId },
    data: {
      status: CaseStatus.PENDING_APPROVAL,
    },
  });
};