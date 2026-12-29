import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { db } from "./db";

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
  dueDate: Date | null;
  createdAt: Date;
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