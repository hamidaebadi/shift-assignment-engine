
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import shiftRoutes from "./api/routes/shiftRoutes.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

// REST API
app.use("/api", shiftRoutes);

app.get("/api/health", (req, res) => {
    res.json({ status: "running" });
});

// Handle unknown API endpoints
app.use("/api", (req, res) => {
    res.status(404).json({
        error: "API endpoint not found"
    });
});

// Serve the compiled React application
const frontendPath = path.resolve(
    __dirname,
    "../../frontend/dist"
);

app.use(express.static(frontendPath));

// React fallback
app.get(/.*/, (req, res) => {
    res.sendFile(
        path.join(frontendPath, "index.html")
    );
});

export default app;
