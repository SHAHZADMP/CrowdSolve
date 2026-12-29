import { prisma } from "../../config/prisma";
import type { CreateEvidenceInput } from "./evidence.validation";
import { cloudinary } from "../../config/cloudinary";
import type { UploadApiResponse } from "cloudinary";
import type { Express } from "express";
import type { UserRole, EvidenceType } from "../../../generated/prisma/enums";
import type { Prisma } from "../../../generated/prisma/client";

// --------------------------------------------------
// HELPER: Check whether a case is published or solved
// --------------------------------------------------

const isCaseReadOnly = (status: string): boolean => {
  return status === "PUBLISHED" || status === "SOLVED";
};

// --------------------------------------------------
// HELPER: Determine Cloudinary resource type
// --------------------------------------------------

const getResourceTypeFromMime = (
  fileType: string
): "image" | "video" | "raw" => {
  if (fileType.startsWith("image/")) {
    return "image";
  }

  if (
    fileType.startsWith("video/") ||
    fileType.startsWith("audio/")
  ) {
    return "video";
  }

  return "raw";
};

// Prefer the resource type saved during upload.
// Fall back to MIME type for older records.
const getAssetResourceType = (asset: {
  cloudinaryResourceType: string | null;
  fileType: string;
}): "image" | "video" | "raw" => {
  const savedType = asset.cloudinaryResourceType;

  if (
    savedType === "image" ||
    savedType === "video" ||
    savedType === "raw"
  ) {
    return savedType;
  }

  return getResourceTypeFromMime(asset.fileType);
};

// --------------------------------------------------
// CREATE EVIDENCE
// --------------------------------------------------

export const createEvidence = async (
  input: CreateEvidenceInput,
  userId: string
) => {
  const existingCase = await prisma.caseFile.findUnique({
    where: {
      caseId: input.caseId,
    },
    select: {
      caseId: true,
      authorId: true,
      status: true,
    },
  });

  if (!existingCase) {
    throw new Error("Case not found");
  }

  if (existingCase.authorId !== userId) {
    throw new Error(
      "You are not authorized to add evidence to this case"
    );
  }

  if (isCaseReadOnly(existingCase.status)) {
    throw new Error(
      "Cannot add evidence to a published or solved case"
    );
  }

  return prisma.evidence.create({
    data: {
      caseId: input.caseId,
      title: input.title.trim(),
      description: input.description,
      evidenceType: input.evidenceType,
      importance: input.importance,
      isLocked: input.isLocked ?? false,
      forensicDetails: input.forensicDetails,
      tags: input.tags,
    },
    include: {
      assets: true,
    },
  });
};

// --------------------------------------------------
// GET EVIDENCE BY CASE
// --------------------------------------------------

export const getEvidenceByCase = async (
  caseId: string,
  userId: string,
  role: UserRole
) => {
  const existingCase = await prisma.caseFile.findUnique({
    where: { caseId },
    select: {
      caseId: true,
      authorId: true,
      status: true,
    },
  });

  if (!existingCase) {
    throw new Error("Case not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = existingCase.authorId === userId;
  const isPublished = isCaseReadOnly(existingCase.status);

  if (!isAdmin && !isAuthor && !isPublished) {
    throw new Error(
      "You are not authorized to view this evidence"
    );
  }

  return prisma.evidence.findMany({
    where: { caseId },
    include: {
      assets: true,
    },
    orderBy: {
      title: "asc",
    },
  });
};

// --------------------------------------------------
// GET EVIDENCE BY ID
// --------------------------------------------------

export const getEvidenceById = async (
  evidenceId: string,
  userId: string,
  role: UserRole
) => {
  const evidence = await prisma.evidence.findUnique({
    where: { evidenceId },
    include: {
      assets: true,
      case: {
        select: {
          caseId: true,
          authorId: true,
          status: true,
        },
      },
    },
  });

  if (!evidence) {
    throw new Error("Evidence not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = evidence.case.authorId === userId;
  const isPublished = isCaseReadOnly(evidence.case.status);

  if (!isAdmin && !isAuthor && !isPublished) {
    throw new Error(
      "You are not authorized to view this evidence"
    );
  }

  return evidence;
};

// --------------------------------------------------
// UPDATE EVIDENCE
// --------------------------------------------------

export const updateEvidence = async (
  evidenceId: string,
  input: Partial<CreateEvidenceInput>,
  userId: string,
  role: UserRole
) => {
  const evidence = await prisma.evidence.findUnique({
    where: { evidenceId },
    include: {
      case: {
        select: {
          authorId: true,
          status: true,
        },
      },
    },
  });

  if (!evidence) {
    throw new Error("Evidence not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = evidence.case.authorId === userId;

  if (!isAdmin && !isAuthor) {
    throw new Error(
      "You are not authorized to update this evidence"
    );
  }

  if (isCaseReadOnly(evidence.case.status)) {
    throw new Error(
      "Cannot update evidence in a published or solved case"
    );
  }

  return prisma.evidence.update({
    where: { evidenceId },
    data: {
      title: input.title?.trim(),
      description: input.description,
      evidenceType: input.evidenceType,
      importance: input.importance,
      isLocked: input.isLocked,
      forensicDetails: input.forensicDetails,
      tags: input.tags,
    },
    include: {
      assets: true,
    },
  });
};

// --------------------------------------------------
// DELETE EVIDENCE
// --------------------------------------------------

export const deleteEvidence = async (
  evidenceId: string,
  userId: string,
  role: UserRole
) => {
  const evidence = await prisma.evidence.findUnique({
    where: { evidenceId },
    include: {
      assets: true,
      case: {
        select: {
          authorId: true,
          status: true,
        },
      },
    },
  });

  if (!evidence) {
    throw new Error("Evidence not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = evidence.case.authorId === userId;

  if (!isAdmin && !isAuthor) {
    throw new Error(
      "You are not authorized to delete this evidence"
    );
  }

  if (isCaseReadOnly(evidence.case.status)) {
    throw new Error(
      "Cannot delete evidence from a published or solved case"
    );
  }

  // Delete associated Cloudinary files first.
  for (const asset of evidence.assets) {
    if (!asset.cloudinaryPublicId) {
      continue;
    }

    const resourceType = getAssetResourceType(asset);

    const result = await cloudinary.uploader.destroy(
      asset.cloudinaryPublicId,
      {
        resource_type: resourceType,
      }
    );

    if (
      result.result !== "ok" &&
      result.result !== "not found"
    ) {
      throw new Error(
        `Failed to delete Cloudinary file: ${asset.fileName}`
      );
    }
  }

  // Delete database records.
  await prisma.$transaction(async (tx) => {
    await tx.evidenceAsset.deleteMany({
      where: { evidenceId },
    });

    await tx.evidence.delete({
      where: { evidenceId },
    });
  });

  return {
    message: "Evidence and associated assets deleted successfully",
  };
};

// --------------------------------------------------
// UPLOAD BUFFER TO CLOUDINARY
// --------------------------------------------------

const uploadBufferToCloudinary = (
  file: Express.Multer.File,
  evidenceId: string
): Promise<UploadApiResponse> => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `crowdsolve/evidence/${evidenceId}`,
        resource_type: "auto",
        use_filename: true,
        unique_filename: true,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(
            new Error("Cloudinary returned no upload result")
          );
        }

        resolve(result);
      }
    );

    stream.end(file.buffer);
  });
};

// --------------------------------------------------
// UPLOAD EVIDENCE ASSETS
// --------------------------------------------------

export const uploadEvidenceAssets = async (
  evidenceId: string,
  files: Express.Multer.File[],
  userId: string,
  role: UserRole
) => {
  if (!files || files.length === 0) {
    throw new Error("At least one file is required");
  }

  const evidence = await prisma.evidence.findUnique({
    where: { evidenceId },
    include: {
      case: {
        select: {
          authorId: true,
          status: true,
        },
      },
    },
  });

  if (!evidence) {
    throw new Error("Evidence not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = evidence.case.authorId === userId;

  if (!isAdmin && !isAuthor) {
    throw new Error(
      "You are not authorized to upload files to this evidence"
    );
  }

  if (isCaseReadOnly(evidence.case.status)) {
    throw new Error(
      "Cannot upload files to evidence in a published or solved case"
    );
  }

  const uploadedFiles: {
    result: UploadApiResponse;
    fileType: string;
    fileName: string;
  }[] = [];

  try {
    // Upload each file to Cloudinary.
    for (const file of files) {
      const result = await uploadBufferToCloudinary(
        file,
        evidenceId
      );

      uploadedFiles.push({
        result,
        fileType: file.mimetype,
        fileName: file.originalname,
      });
    }

    // Save file details in PostgreSQL.
    await prisma.evidenceAsset.createMany({
      data: uploadedFiles.map(
        ({ result, fileType, fileName }) => ({
          evidenceId,
          fileUrl: result.secure_url,
          fileType,
          fileName,
          cloudinaryPublicId: result.public_id,
          cloudinaryResourceType: result.resource_type,
        })
      ),
    });

    return prisma.evidenceAsset.findMany({
      where: { evidenceId },
      orderBy: {
        fileName: "asc",
      },
    });
  } catch (error) {
    // Roll back Cloudinary uploads if database saving fails.
    await Promise.allSettled(
      uploadedFiles.map(({ result }) =>
        cloudinary.uploader.destroy(result.public_id, {
          resource_type: result.resource_type,
        })
      )
    );

    throw error;
  }
};

// --------------------------------------------------
// DELETE SINGLE EVIDENCE ASSET
// --------------------------------------------------

export const deleteEvidenceAsset = async (
  assetId: string,
  userId: string,
  role: UserRole
) => {
  const asset = await prisma.evidenceAsset.findUnique({
    where: { assetId },
    include: {
      evidence: {
        include: {
          case: {
            select: {
              authorId: true,
              status: true,
            },
          },
        },
      },
    },
  });

  if (!asset) {
    throw new Error("Evidence asset not found");
  }

  const isAdmin = role === "ADMIN";
  const isAuthor = asset.evidence.case.authorId === userId;

  if (!isAdmin && !isAuthor) {
    throw new Error(
      "You are not authorized to delete this asset"
    );
  }

  if (isCaseReadOnly(asset.evidence.case.status)) {
    throw new Error(
      "Cannot delete assets from a published or solved case"
    );
  }

  // Delete the actual file from Cloudinary.
  if (asset.cloudinaryPublicId) {
    const resourceType = getAssetResourceType(asset);

    const result = await cloudinary.uploader.destroy(
      asset.cloudinaryPublicId,
      {
        resource_type: resourceType,
      }
    );

    if (
      result.result !== "ok" &&
      result.result !== "not found"
    ) {
      throw new Error(
        "Failed to delete file from Cloudinary"
      );
    }
  }

  // Delete the database record.
  await prisma.evidenceAsset.delete({
    where: { assetId },
  });

  return {
    message: "Evidence asset deleted successfully",
    assetId,
  };
};

// --------------------------------------------------
// SEARCH EVIDENCE
// --------------------------------------------------

export const searchEvidence = async (
  userId: string,
  role: UserRole,
  filters: {
    caseId?: string;
    evidenceType?: EvidenceType;
    title?: string;
    importance?: number;
    isLocked?: boolean;
  }
) => {
  const where: Prisma.EvidenceWhereInput = {};

  if (filters.caseId) {
    where.caseId = filters.caseId;
  }

  if (filters.evidenceType) {
    where.evidenceType = filters.evidenceType;
  }

  if (filters.title) {
    where.title = {
      contains: filters.title,
      mode: "insensitive",
    };
  }

  if (filters.importance !== undefined) {
    where.importance = filters.importance;
  }

  if (filters.isLocked !== undefined) {
    where.isLocked = filters.isLocked;
  }

  if (role !== "ADMIN") {
    where.case = {
      OR: [
        { authorId: userId },
        {
          status: {
            in: ["PUBLISHED", "SOLVED"],
          },
        },
      ],
    };
  }

  return prisma.evidence.findMany({
    where,
    include: {
      assets: true,
    },
    orderBy: {
      title: "asc",
    },
  });
};