import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";
import caseRoutes from "./modules/cases/case.routes";
import evidenceRoutes from "./modules/evidence/evidence.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/evidence", evidenceRoutes);
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CrowdSolve API is running",
  });
});

export default app;