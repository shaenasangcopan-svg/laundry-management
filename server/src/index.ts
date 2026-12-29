import type { ResultSetHeader, RowDataPacket } from "mysql2";
interface Customer extends RowDataPacket {
  id: number;
  name: string;
  phone: string;
  address: string | null;
  createdAt: Date;
}

interface CustomerInput {
  name?: string;
  phone?: string;
  address?: string;
}

interface DashboardSummary extends RowDataPacket {
  totalCustomers: number;
  totalLaundry: number;
  readyLaundry: number;
  unpaidTotal: string;
}

import express, { type NextFunction, type Request, type Response } from "express";
import { db } from "./db";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());


app.get("/api/health", (req, res) => {
  res.json({ message: "Hello from Laundry" });
});

app.get("/api/customers", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const [rows] = await db.query<Customer[]>(
    "SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name",
    [`%${search}%`, `%${search}%`]
  );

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

app.post("/api/customers", async (req, res) => {
  const { name, phone, address }: CustomerInput = req.body ?? {};

  if (!name || !phone) {
    res.status(400).json({ message: "Name and phone are required" });
    return;
  }

  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
    [name, phone, address ?? null]
  );

  res.status(201).json({ id: result.insertId, name, phone, address: address ?? null });
});

app.put("/api/customers/:id", async (req, res) => {
  const { name, phone, address }: CustomerInput = req.body ?? {};

  if (!name || !phone) {
    res.status(400).json({ message: "Name and phone are required" });
    return;
  }

  const [result] = await db.query<ResultSetHeader>(
    "UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?",
    [name, phone, address ?? null, req.params.id]
  );

  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Customer not found" });
    return;
  }

  res.json({ id: Number(req.params.id), name, phone, address: address ?? null });
});

app.delete("/api/customers/:id", async (req, res) => {
  // 1. Check for laundry first
  const [laundries] = await db.query<RowDataPacket[]>(
    "SELECT id FROM laundries WHERE customerId = ? LIMIT 1",
    [req.params.id]
  );

  if (laundries.length > 0) {
    res.status(400).json({ message: "Cannot delete: this customer still has laundry" });
    return;
  }

  // 2. Then delete the customer
  const [result] = await db.query<ResultSetHeader>(
    "DELETE FROM customers WHERE id = ?",
    [req.params.id]
  );

  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Customer not found" });
    return;
  }

  res.status(204).send();
});

app.get("/api/dashboard", async (req, res) => {
  const [rows] = await db.query<DashboardSummary[]>(`
    SELECT
      (SELECT COUNT(*) FROM customers) AS totalCustomers,
      (SELECT COUNT(*) FROM laundries) AS totalLaundry,
      (SELECT COUNT(*) FROM laundries WHERE status = 'Ready') AS readyLaundry,
      (SELECT COALESCE(SUM(totalPrice), 0) FROM laundries WHERE isPaid = FALSE) AS unpaidTotal
  `);

  res.json(rows[0]);
});

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
}); 

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});