-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('DETECTIVE_PLAYER', 'INVESTIGATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "CaseStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'SOLVED');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('ROOKIE', 'DETECTIVE', 'INSPECTOR', 'MASTERMIND');

-- CreateEnum
CREATE TYPE "EvidenceType" AS ENUM ('PHOTO', 'VIDEO', 'AUDIO', 'WEAPON', 'FINGERPRINT', 'DNA', 'PDF', 'MAP', 'CHAT', 'NOTE', 'CCTV');

-- CreateEnum
CREATE TYPE "TheoryTier" AS ENUM ('S', 'A', 'B', 'C', 'D');

-- CreateEnum
CREATE TYPE "TheoryStatus" AS ENUM ('SUBMITTED', 'VERIFIED_LEAD', 'PRIME_SOLVED_THEORY', 'UNDER_INVESTIGATION', 'DISCREDITED');

-- CreateEnum
CREATE TYPE "PersonType" AS ENUM ('SUSPECT', 'VICTIM', 'WITNESS');

-- CreateEnum
CREATE TYPE "PriorityLevel" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateTable
CREATE TABLE "dim_role" (
    "role_id" UUID NOT NULL,
    "role_name" "UserRole" NOT NULL,
    "description" TEXT,

    CONSTRAINT "dim_role_pkey" PRIMARY KEY ("role_id")
);

-- CreateTable
CREATE TABLE "dim_user" (
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "profile_image" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dim_user_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "fact_session" (
    "session_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_session_pkey" PRIMARY KEY ("session_id")
);

-- CreateTable
CREATE TABLE "dim_case_file" (
    "case_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "ground_truth_suspect_id" UUID,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "crime_type" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "incident_date" TIMESTAMP(3) NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "status" "CaseStatus" NOT NULL DEFAULT 'DRAFT',
    "priority_score" DOUBLE PRECISION,
    "priority_level" "PriorityLevel",
    "priority_reason" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "dim_case_file_pkey" PRIMARY KEY ("case_id")
);

-- CreateTable
CREATE TABLE "fact_case_version" (
    "version_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "version_number" INTEGER NOT NULL,
    "change_description" TEXT,
    "created_by" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_case_version_pkey" PRIMARY KEY ("version_id")
);

-- CreateTable
CREATE TABLE "fact_case_approval" (
    "approval_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "reviewer_id" UUID NOT NULL,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "remarks" TEXT,
    "reviewed_at" TIMESTAMP(3),

    CONSTRAINT "fact_case_approval_pkey" PRIMARY KEY ("approval_id")
);

-- CreateTable
CREATE TABLE "dim_person" (
    "person_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "full_name" TEXT NOT NULL,
    "age" INTEGER,
    "gender" TEXT,
    "biography" TEXT,
    "type" "PersonType" NOT NULL,

    CONSTRAINT "dim_person_pkey" PRIMARY KEY ("person_id")
);

-- CreateTable
CREATE TABLE "dim_suspect" (
    "suspect_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "motive" TEXT,
    "alibi" TEXT,
    "risk_level" TEXT,
    "transcript" TEXT,
    "is_culprit" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "dim_suspect_pkey" PRIMARY KEY ("suspect_id")
);

-- CreateTable
CREATE TABLE "dim_victim" (
    "victim_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "medical_history" TEXT,
    "cause_of_death" TEXT,

    CONSTRAINT "dim_victim_pkey" PRIMARY KEY ("victim_id")
);

-- CreateTable
CREATE TABLE "dim_witness" (
    "witness_id" UUID NOT NULL,
    "person_id" UUID NOT NULL,
    "statement" TEXT,
    "reliability_score" DOUBLE PRECISION,
    "emotion_analysis" TEXT,

    CONSTRAINT "dim_witness_pkey" PRIMARY KEY ("witness_id")
);

-- CreateTable
CREATE TABLE "dim_evidence" (
    "evidence_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "evidence_type" "EvidenceType" NOT NULL,
    "importance" INTEGER,
    "is_locked" BOOLEAN NOT NULL DEFAULT false,
    "forensic_details" TEXT,
    "tags" JSONB,

    CONSTRAINT "dim_evidence_pkey" PRIMARY KEY ("evidence_id")
);

-- CreateTable
CREATE TABLE "dim_evidence_asset" (
    "asset_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_type" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,

    CONSTRAINT "dim_evidence_asset_pkey" PRIMARY KEY ("asset_id")
);

-- CreateTable
CREATE TABLE "dim_crime_scene" (
    "scene_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "lighting" TEXT,
    "weather" TEXT,
    "sound" TEXT,
    "scene_description" TEXT,

    CONSTRAINT "dim_crime_scene_pkey" PRIMARY KEY ("scene_id")
);

-- CreateTable
CREATE TABLE "dim_hotspot" (
    "hotspot_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "scene_id" UUID NOT NULL,
    "hotspot_name" TEXT NOT NULL,
    "position_x" DOUBLE PRECISION NOT NULL,
    "position_y" DOUBLE PRECISION NOT NULL,
    "hotspot_type" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "dim_hotspot_pkey" PRIMARY KEY ("hotspot_id")
);

-- CreateTable
CREATE TABLE "bridge_hotspot_evidence" (
    "hotspot_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,

    CONSTRAINT "bridge_hotspot_evidence_pkey" PRIMARY KEY ("hotspot_id","evidence_id")
);

-- CreateTable
CREATE TABLE "fact_timeline_event" (
    "event_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "event_title" TEXT NOT NULL,
    "description" TEXT,
    "event_date" TIMESTAMP(3) NOT NULL,
    "sequence_number" INTEGER NOT NULL,

    CONSTRAINT "fact_timeline_event_pkey" PRIMARY KEY ("event_id")
);

-- CreateTable
CREATE TABLE "fact_interrogation" (
    "interrogation_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "suspect_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "emotion" TEXT,
    "defensiveness" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_interrogation_pkey" PRIMARY KEY ("interrogation_id")
);

-- CreateTable
CREATE TABLE "fact_player_note" (
    "note_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_player_note_pkey" PRIMARY KEY ("note_id")
);

-- CreateTable
CREATE TABLE "fact_player_pin" (
    "pin_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "evidence_id" UUID,
    "suspect_id" UUID,

    CONSTRAINT "fact_player_pin_pkey" PRIMARY KEY ("pin_id")
);

-- CreateTable
CREATE TABLE "dim_newspaper_article" (
    "article_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "headline" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "publish_date" TIMESTAMP(3),
    "snippet" TEXT,
    "article_url" TEXT,
    "relevance_score" DOUBLE PRECISION,
    "search_query" TEXT,

    CONSTRAINT "dim_newspaper_article_pkey" PRIMARY KEY ("article_id")
);

-- CreateTable
CREATE TABLE "fact_theory_submission" (
    "theory_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "primary_suspect_id" UUID NOT NULL,
    "explanation" TEXT NOT NULL,
    "confidence_score" INTEGER NOT NULL,
    "alternative_theory" TEXT,
    "total_score" DOUBLE PRECISION,
    "rank_tier" "TheoryTier",
    "verification_status" "TheoryStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_theory_submission_pkey" PRIMARY KEY ("theory_id")
);

-- CreateTable
CREATE TABLE "bridge_theory_evidence" (
    "theory_id" UUID NOT NULL,
    "evidence_id" UUID NOT NULL,

    CONSTRAINT "bridge_theory_evidence_pkey" PRIMARY KEY ("theory_id","evidence_id")
);

-- CreateTable
CREATE TABLE "fact_theory_evaluation" (
    "evaluation_id" UUID NOT NULL,
    "theory_id" UUID NOT NULL,
    "logic_score" DOUBLE PRECISION,
    "evidence_score" DOUBLE PRECISION,
    "timeline_score" DOUBLE PRECISION,
    "creativity_score" DOUBLE PRECISION,
    "overall_score" DOUBLE PRECISION,
    "feedback" TEXT,
    "strengths" JSONB,
    "weaknesses" JSONB,
    "uncovered_leads" JSONB,

    CONSTRAINT "fact_theory_evaluation_pkey" PRIMARY KEY ("evaluation_id")
);

-- CreateTable
CREATE TABLE "fact_collective_intelligence" (
    "intelligence_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "total_submissions" INTEGER NOT NULL DEFAULT 0,
    "suspect_breakdown" JSONB,
    "most_common_suspect_id" UUID,
    "top_evidence_used" JSONB,
    "theory_clusters" JSONB,
    "police_summary" TEXT,
    "confidence_level" DOUBLE PRECISION,
    "generated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_collective_intelligence_pkey" PRIMARY KEY ("intelligence_id")
);

-- CreateTable
CREATE TABLE "fact_theory_vote" (
    "vote_id" UUID NOT NULL,
    "theory_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_theory_vote_pkey" PRIMARY KEY ("vote_id")
);

-- CreateTable
CREATE TABLE "dim_player_profile" (
    "profile_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "total_xp" INTEGER NOT NULL DEFAULT 0,
    "level" INTEGER NOT NULL DEFAULT 1,
    "rank" TEXT NOT NULL DEFAULT 'Rookie Sleuth',
    "coins" INTEGER NOT NULL DEFAULT 0,
    "streak_days" INTEGER NOT NULL DEFAULT 0,
    "completed_cases" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "dim_player_profile_pkey" PRIMARY KEY ("profile_id")
);

-- CreateTable
CREATE TABLE "dim_achievement" (
    "achievement_id" UUID NOT NULL,
    "achievement_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "xp_reward" INTEGER NOT NULL DEFAULT 0,
    "condition" TEXT NOT NULL,

    CONSTRAINT "dim_achievement_pkey" PRIMARY KEY ("achievement_id")
);

-- CreateTable
CREATE TABLE "bridge_player_achievement" (
    "player_achievement_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "achievement_id" UUID NOT NULL,
    "unlocked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bridge_player_achievement_pkey" PRIMARY KEY ("player_achievement_id")
);

-- CreateTable
CREATE TABLE "fact_xp_transaction" (
    "transaction_id" UUID NOT NULL,
    "player_id" UUID NOT NULL,
    "activity_type" TEXT NOT NULL,
    "reference_id" UUID,
    "xp_earned" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_xp_transaction_pkey" PRIMARY KEY ("transaction_id")
);

-- CreateTable
CREATE TABLE "fact_moderation_log" (
    "moderation_id" UUID NOT NULL,
    "admin_id" UUID NOT NULL,
    "case_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_moderation_log_pkey" PRIMARY KEY ("moderation_id")
);

-- CreateTable
CREATE TABLE "fact_audit_log" (
    "audit_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "entity_type" TEXT NOT NULL,
    "entity_id" UUID,
    "details" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fact_audit_log_pkey" PRIMARY KEY ("audit_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "dim_role_role_name_key" ON "dim_role"("role_name");

-- CreateIndex
CREATE UNIQUE INDEX "dim_user_email_key" ON "dim_user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "fact_session_token_hash_key" ON "fact_session"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "fact_case_version_case_id_version_number_key" ON "fact_case_version"("case_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "dim_suspect_person_id_key" ON "dim_suspect"("person_id");

-- CreateIndex
CREATE UNIQUE INDEX "dim_victim_person_id_key" ON "dim_victim"("person_id");

-- CreateIndex
CREATE UNIQUE INDEX "dim_witness_person_id_key" ON "dim_witness"("person_id");

-- CreateIndex
CREATE UNIQUE INDEX "dim_crime_scene_case_id_key" ON "dim_crime_scene"("case_id");

-- CreateIndex
CREATE UNIQUE INDEX "fact_collective_intelligence_case_id_key" ON "fact_collective_intelligence"("case_id");

-- CreateIndex
CREATE UNIQUE INDEX "fact_theory_vote_theory_id_player_id_key" ON "fact_theory_vote"("theory_id", "player_id");

-- CreateIndex
CREATE UNIQUE INDEX "dim_player_profile_user_id_key" ON "dim_player_profile"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "dim_achievement_achievement_name_key" ON "dim_achievement"("achievement_name");

-- CreateIndex
CREATE UNIQUE INDEX "bridge_player_achievement_player_id_achievement_id_key" ON "bridge_player_achievement"("player_id", "achievement_id");

-- AddForeignKey
ALTER TABLE "dim_user" ADD CONSTRAINT "dim_user_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "dim_role"("role_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_session" ADD CONSTRAINT "fact_session_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_case_file" ADD CONSTRAINT "dim_case_file_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_case_file" ADD CONSTRAINT "dim_case_file_ground_truth_suspect_id_fkey" FOREIGN KEY ("ground_truth_suspect_id") REFERENCES "dim_suspect"("suspect_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_case_version" ADD CONSTRAINT "fact_case_version_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_case_version" ADD CONSTRAINT "fact_case_version_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_case_approval" ADD CONSTRAINT "fact_case_approval_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_case_approval" ADD CONSTRAINT "fact_case_approval_reviewer_id_fkey" FOREIGN KEY ("reviewer_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_person" ADD CONSTRAINT "dim_person_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_suspect" ADD CONSTRAINT "dim_suspect_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "dim_person"("person_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_victim" ADD CONSTRAINT "dim_victim_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "dim_person"("person_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_witness" ADD CONSTRAINT "dim_witness_person_id_fkey" FOREIGN KEY ("person_id") REFERENCES "dim_person"("person_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_evidence" ADD CONSTRAINT "dim_evidence_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_evidence_asset" ADD CONSTRAINT "dim_evidence_asset_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "dim_evidence"("evidence_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_crime_scene" ADD CONSTRAINT "dim_crime_scene_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_hotspot" ADD CONSTRAINT "dim_hotspot_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_hotspot" ADD CONSTRAINT "dim_hotspot_scene_id_fkey" FOREIGN KEY ("scene_id") REFERENCES "dim_crime_scene"("scene_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_hotspot_evidence" ADD CONSTRAINT "bridge_hotspot_evidence_hotspot_id_fkey" FOREIGN KEY ("hotspot_id") REFERENCES "dim_hotspot"("hotspot_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_hotspot_evidence" ADD CONSTRAINT "bridge_hotspot_evidence_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "dim_evidence"("evidence_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_timeline_event" ADD CONSTRAINT "fact_timeline_event_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_interrogation" ADD CONSTRAINT "fact_interrogation_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_interrogation" ADD CONSTRAINT "fact_interrogation_suspect_id_fkey" FOREIGN KEY ("suspect_id") REFERENCES "dim_suspect"("suspect_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_player_note" ADD CONSTRAINT "fact_player_note_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_player_pin" ADD CONSTRAINT "fact_player_pin_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_player_pin" ADD CONSTRAINT "fact_player_pin_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "dim_evidence"("evidence_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_player_pin" ADD CONSTRAINT "fact_player_pin_suspect_id_fkey" FOREIGN KEY ("suspect_id") REFERENCES "dim_suspect"("suspect_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_newspaper_article" ADD CONSTRAINT "dim_newspaper_article_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_submission" ADD CONSTRAINT "fact_theory_submission_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_submission" ADD CONSTRAINT "fact_theory_submission_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_submission" ADD CONSTRAINT "fact_theory_submission_primary_suspect_id_fkey" FOREIGN KEY ("primary_suspect_id") REFERENCES "dim_suspect"("suspect_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_theory_evidence" ADD CONSTRAINT "bridge_theory_evidence_theory_id_fkey" FOREIGN KEY ("theory_id") REFERENCES "fact_theory_submission"("theory_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_theory_evidence" ADD CONSTRAINT "bridge_theory_evidence_evidence_id_fkey" FOREIGN KEY ("evidence_id") REFERENCES "dim_evidence"("evidence_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_evaluation" ADD CONSTRAINT "fact_theory_evaluation_theory_id_fkey" FOREIGN KEY ("theory_id") REFERENCES "fact_theory_submission"("theory_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_collective_intelligence" ADD CONSTRAINT "fact_collective_intelligence_case_id_fkey" FOREIGN KEY ("case_id") REFERENCES "dim_case_file"("case_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_collective_intelligence" ADD CONSTRAINT "fact_collective_intelligence_most_common_suspect_id_fkey" FOREIGN KEY ("most_common_suspect_id") REFERENCES "dim_suspect"("suspect_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_vote" ADD CONSTRAINT "fact_theory_vote_theory_id_fkey" FOREIGN KEY ("theory_id") REFERENCES "fact_theory_submission"("theory_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_theory_vote" ADD CONSTRAINT "fact_theory_vote_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dim_player_profile" ADD CONSTRAINT "dim_player_profile_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_player_achievement" ADD CONSTRAINT "bridge_player_achievement_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_player_profile"("profile_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bridge_player_achievement" ADD CONSTRAINT "bridge_player_achievement_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "dim_achievement"("achievement_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_xp_transaction" ADD CONSTRAINT "fact_xp_transaction_player_id_fkey" FOREIGN KEY ("player_id") REFERENCES "dim_player_profile"("profile_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_moderation_log" ADD CONSTRAINT "fact_moderation_log_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fact_audit_log" ADD CONSTRAINT "fact_audit_log_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "dim_user"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
