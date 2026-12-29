import { useEffect, useState, type FormEvent } from "react";
import { getCustomers, type Customer, type LaundryInput } from "../api";

interface LaundryFormProps {
  initial?: LaundryInput;
  onSave: (input: LaundryInput) => Promise<void>;
}

function LaundryForm({ initial, onSave }: LaundryFormProps) {
  // Memory
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState(String(initial?.customerId ?? ""));
  const [serviceType, setServiceType] = useState(initial?.serviceType ?? "Wash & Fold");
  const [weightKg, setWeightKg] = useState(String(initial?.weightKg ?? ""));
  const [pricePerKg, setPricePerKg] = useState(String(initial?.pricePerKg ?? ""));
  const [status, setStatus] = useState(initial?.status ?? "Received");
  const [isPaid, setIsPaid] = useState(initial?.isPaid ?? false);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [error, setError] = useState("");

  const total = Number(weightKg) * Number(pricePerKg);

  // Actions
  useEffect(() => {
    getCustomers()
      .then((data) => setCustomers(data))
      .catch((err: Error) => setError(err.message));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!customerId) {
      setError("Please choose a customer.");
      return;
    }
    if (!(Number(weightKg) > 0) || !(Number(pricePerKg) > 0)) {
      setError("Weight and price must be more than 0.");
      return;
    }

    try {
      await onSave({
        customerId: Number(customerId),
        serviceType,
        weightKg: Number(weightKg),
        pricePerKg: Number(pricePerKg),
        status,
        isPaid,
        dueDate: dueDate || null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  // What shows on the screen
  return (
    <form onSubmit={handleSubmit}>
      <label>
        Customer
        <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Choose a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>{customer.name}</option>
          ))}
        </select>
      </label>

      <label>
        Service
        <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
          <option>Wash & Fold</option>
          <option>Wash & Iron</option>
          <option>Dry Clean</option>
        </select>
      </label>

      <label>
        Weight (kg)
        <input type="number" step="0.01" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} />
      </label>

      <label>
        Price per kg (₱)
        <input type="number" step="0.01" value={pricePerKg} onChange={(e) => setPricePerKg(e.target.value)} />
      </label>

      <label>
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Received</option>
          <option>Washing</option>
          <option>Ready</option>
          <option>Claimed</option>
        </select>
      </label>

      <label>
        Due date
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </label>

      <label>
        Paid
        <input type="checkbox" checked={isPaid} onChange={(e) => setIsPaid(e.target.checked)} />
      </label>

      <p>Total: ₱{total.toFixed(2)}</p>
      <button type="submit">Save</button>
      {error && <p>{error}</p>}
    </form>
  );
}

export default LaundryForm;