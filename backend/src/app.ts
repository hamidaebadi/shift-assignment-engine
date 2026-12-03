
import express from "express";
import cors from "cors";

import shiftRoutes from "./api/routes/shiftRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        name: "Cleaning Shift Management API",
        status: "running"
    });
});

app.use("/api", shiftRoutes);

export default app;
