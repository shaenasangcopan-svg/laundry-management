import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { db } from "./db";
import { laundryRouter } from "./laundries";

// ---------- Types ----------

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

interface Laundry extends RowDataPacket {
  id: number;
  customerId: number;
  serviceType: string;
  weightKg: string;
  pricePerKg: string;
  totalPrice: string;
  status: string;
  isPaid: number;
  dueDate: Date | null;
  createdAt: Date;
}

// ---------- Validation ----------

function validateCustomer(input: CustomerInput): string | null {
  if (typeof input.name !== "string" || !input.name.trim()) {
    return "Name is required";
  }
  if (input.name.trim().length > 100) {
    return "Name must be 100 characters or less";
  }
  if (typeof input.phone !== "string" || !/^09\d{9}$/.test(input.phone.trim())) {
    return "Phone must be 11 digits and start with 09";
  }
  if (input.address != null && (typeof input.address !== "string" || input.address.length > 255)) {
    return "Address must be 255 characters or less";
  }
  return null;
}

// ---------- App setup ----------

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Hello from Laundry" });
});

// ---------- Customers ----------

// List and search
app.get("/api/customers", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const [rows] = await db.query<Customer[]>(
    "SELECT * FROM customers WHERE name LIKE ? OR phone LIKE ? ORDER BY name",
    [`%${search}%`, `%${search}%`]
  );

  res.json(rows);
});

// Get one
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

// Get all laundry of one customer
app.get("/api/customers/:id/laundries", async (req, res) => {
  const [rows] = await db.query<Laundry[]>(
    "SELECT * FROM laundries WHERE customerId = ? ORDER BY createdAt DESC",
    [req.params.id]
  );

  res.json(rows);
});

// Create
app.post("/api/customers", async (req, res) => {
  const input: CustomerInput = req.body ?? {};
  const problem = validateCustomer(input);

  if (problem) {
    res.status(400).json({ message: problem });
    return;
  }

  const name = input.name?.trim();
  const phone = input.phone?.trim();
  const address = input.address?.trim() || null;

  const [result] = await db.query<ResultSetHeader>(
    "INSERT INTO customers (name, phone, address) VALUES (?, ?, ?)",
    [name, phone, address]
  );

  res.status(201).json({ id: result.insertId, name, phone, address });
});

// Update
app.put("/api/customers/:id", async (req, res) => {
  const input: CustomerInput = req.body ?? {};
  const problem = validateCustomer(input);

  if (problem) {
    res.status(400).json({ message: problem });
    return;
  }

  const name = input.name?.trim();
  const phone = input.phone?.trim();
  const address = input.address?.trim() || null;

  const [result] = await db.query<ResultSetHeader>(
    "UPDATE customers SET name = ?, phone = ?, address = ? WHERE id = ?",
    [name, phone, address, req.params.id]
  );

  if (result.affectedRows === 0) {
    res.status(404).json({ message: "Customer not found" });
    return;
  }

  res.json({ id: Number(req.params.id), name, phone, address });
});

// Delete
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

// ---------- Laundry ----------

app.use("/api/laundries", laundryRouter);
// ---------- Dashboard ----------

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

// ---------- Error handler (keep this last) ----------

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});