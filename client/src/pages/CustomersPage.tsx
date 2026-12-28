import { useEffect, useState, type FormEvent } from "react";

const API_URL = "http://localhost:3000/api/customers";

interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string | null;
}

async function getCustomers(): Promise<Customer[]> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

function CustomersPage() {
      const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // What the user types in the form
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    getCustomers()
      .then((data) => setCustomers(data))
      .catch(() => setError("Could not load customers. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    if (!name.trim() || !phone.trim()) {
      setFormError("Please enter a name and phone number.");
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      });

      if (!res.ok) {
        const data = await res.json();
        setFormError(data.message);
        return;
      }

      setName("");
      setPhone("");
      setAddress("");
      setCustomers(await getCustomers());
    } catch {
      setFormError("Could not reach the server.");
    }
  }

  async function handleDelete(customer: Customer) {
  if (!window.confirm(`Delete ${customer.name}?`)) return;
  setError("");

  try {
    const res = await fetch(`${API_URL}/${customer.id}`, { method: "DELETE" });

    if (!res.ok) {
      const data = await res.json();
      setError(data.message);
      return;
    }

    setCustomers(await getCustomers());
  } catch {
    setError("Could not reach the server.");
  }
}

  return (
    <main>
      <h1>Customers</h1>

      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <button type="submit">Save</button>
      </form>
      {formError && <p>{formError}</p>}

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && customers.length === 0 && <p>No customers yet.</p>}

      <ul>
  {customers.map((customer) => (
    <li key={customer.id}>
      {customer.name} - {customer.phone}{" "}
      <button onClick={() => handleDelete(customer)}>Delete</button>
    </li>
  ))}
</ul>
    </main>
  );
}

export default CustomersPage;