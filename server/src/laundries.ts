import { Router } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "./db";

const SERVICE_TYPES = ["Wash & Fold", "Wash & Iron", "Dry Clean"];
const STATUSES = ["Received", "Washing", "Ready", "Claimed"];

interface Laundry extends RowDataPacket {
  id: number;
  customerId: number;
  customerName: string;
  serviceType: string;
  weightKg: string;
  pricePerKg: string;
  totalPrice: string;
  status: string;
  isPaid: number;
  dueDate: string | null;
  createdAt: Date;
}

interface LaundryInput {
  customerId: number;
  serviceType: string;
  weightKg: number;
  pricePerKg: number;
  status: string;
  isPaid: boolean;
  dueDate: string | null;
}

// Returns a message if something is wrong, or null if everything is okay
function validateLaundry(input: LaundryInput): string | null {
  if (!Number.isInteger(input.customerId)) return "Customer is required";
  if (!SERVICE_TYPES.includes(input.serviceType)) return "Choose a valid service type";
  if (!(input.weightKg > 0 && input.weightKg < 1000)) return "Weight must be more than 0 and less than 1000 kg";
  if (!(input.pricePerKg > 0 && input.pricePerKg < 10000)) return "Price per kg must be more than 0 and less than 10000";
  if (!STATUSES.includes(input.status)) return "Choose a valid status";
  if (input.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) return "Due date must look like 2026-12-30";
  return null;
}

// Turns the request body into clean values
function readInput(body: Partial<LaundryInput> = {}): LaundryInput {
  return {
    customerId: Number(body.customerId),
    serviceType: String(body.serviceType ?? ""),
    weightKg: Number(body.weightKg),
    pricePerKg: Number(body.pricePerKg),
    status: body.status ?? "Received",
    isPaid: body.isPaid === true,
    dueDate: body.dueDate || null,
  };
}

async function findLaundry(id: number | string): Promise<Laundry | undefined> {
  const [rows] = await db.query<Laundry[]>(
    `SELECT laundries.*, customers.name AS customerName
     FROM laundries
     JOIN customers ON laundries.customerId = customers.id
     WHERE laundries.id = ?`,
    [id]
  );
  return rows[0];
}

async function customerExists(id: number): Promise<boolean> {
  const [rows] = await db.query<RowDataPacket[]>("SELECT id FROM customers WHERE id = ?", [id]);
  return rows.length > 0;
}

export const laundryRouter = Router();

// List all laundry
laundryRouter.get("/", async (req, res) => {
  const [rows] = await db.query<Laundry[]>(`
    SELECT laundries.*, customers.name AS customerName
    FROM laundries
    JOIN customers ON laundries.customerId = customers.id
    ORDER BY laundries.createdAt DESC
  `);

  res.json(rows);
});

// Get one
laundryRouter.get("/:id", async (req, res) => {
  const laundry = await findLaundry(req.params.id);

  if (!laundry) {
    res.status(404).json({ message: "Laundry not found" });
    return;
  }

  res.json(laundry);
});

// Create
laundryRouter.post("/", async (req, res) => {
  const input = readInput(req.body);
  const problem = validateLaundry(input);

  if (problem) {
    res.status(400).json({ message: problem });
    return;
  }

  if (!(await customerExists(input.customerId))) {
    res.status(400).json({ message: "This customer does not exist" });
    return;
  }

  const totalPrice = Math.round(input.weightKg * input.pricePerKg * 100) / 100;

  const [result] = await db.query<ResultSetHeader>(
    `INSERT INTO laundries (customerId, serviceType, weightKg, pricePerKg, totalPrice, status, isPaid, dueDate)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [input.customerId, input.serviceType, input.weightKg, input.pricePerKg, totalPrice, input.status, input.isPaid, input.dueDate]
  );

  res.status(201).json(await findLaundry(result.insertId));
});


// Update
laundryRouter.put("/:id", async (req, res) => {
  const input = readInput(req.body);
  const problem = validateLaundry(input);

  if (problem) {
    res.status(400).json({ message: problem });
    return;
  }

  if (!(await customerExists(input.customerId))) {
    res.status(400).json({ message: "This customer does not exist" });
    return;
  }

  const totalPrice = Math.round(input.weightKg * input.pricePerKg * 100) / 100;

  const [result] = await db.query<ResultSetHeader>(
    `UPDATE laundries
     SET customerId = ?, serviceType = ?, weightKg = ?, pricePerKg = ?, totalPrice = ?, status = ?, isPaid = ?, dueDate = ?
     WHERE id = ?`,
    [input.customerId, input.serviceType, input.weightKg, input.pricePerKg, totalPrice, input.status, input.isPaid, input.dueDate, req.params.id]
  );

  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Laundry not found" });
    return;
  }

  res.json(await findLaundry(req.params.id));
});

// Delete
laundryRouter.delete("/:id", async (req, res) => {
  const [result] = await db.query<ResultSetHeader>(
    "DELETE FROM laundries WHERE id = ?",
    [req.params.id]
  );

  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Laundry not found" });
    return;
  }

  res.status(204).send();
});