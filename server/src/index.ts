import express from "express";
import { db } from "./db";

const app = express();

app.get("/api/health", (req, res) => {
  res.json({ message: "Hello from Laundry" });
});

app.get("/api/customers", async (req, res) => {
    const [rows] = await db.query("SELECT * FROM customers");
    res.json(rows);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});