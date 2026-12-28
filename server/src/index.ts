import type { RowDataPacket } from "mysql2";

interface Customer extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
  address: string | null;
  createdAt: Date;
}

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

app.get("/api/customers/:id", async (req, res) => {
  const [rows] = await db.query<Customer[]>(
    "SELECT * FROM customers WHERE id = ?",
    [req.params.id]
  );

  if (rows.length === 0) {
    res.status(404).json({ message: "Customer not found" });
    return;
  }

  res.json(rows[0]);
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});