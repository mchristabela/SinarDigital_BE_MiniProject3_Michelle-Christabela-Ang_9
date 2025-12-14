import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import authRoutes from "./src/routes/auth.js";
import moodRoutes from "./src/routes/mood.js";
import uploadRoutes from "./src/routes/upload.js";
import { errorHandler, notFound } from "./src/middleware/error.middleware.js";
import { apiLimiter } from "./src/middleware/rateLimiter.middleware.js";

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static("public"));
app.use("/uploads", express.static("public/uploads"));

app.use("/api", apiLimiter);

app.get("/", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/home.html"));
});

app.get("/form", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/form.html"));
});

app.get("/history", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/history.html"));
});

app.get("/edit/:id", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/edit.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(process.cwd(), "public/register.html"));
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/moods", moodRoutes);
app.use("/api/upload", uploadRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

app.use(notFound);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
