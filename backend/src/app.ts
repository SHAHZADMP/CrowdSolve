import express from "express";
import cors from "cors";
import authRoutes from "./modules/auth/auth.routes";


const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CrowdSolve API is running",
  });
});

export default app;