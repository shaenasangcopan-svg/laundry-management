import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteCustomer, getCustomers, type Customer } from "../api";

function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCustomers()
      .then((data) => setCustomers(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(customer: Customer) {
    if (!window.confirm(`Delete ${customer.name}?`)) return;
    setError("");

    try {
      await deleteCustomer(customer.id);
      setCustomers(await getCustomers());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main>
      <h1>Customers</h1>
      <Link to="/customers/new">Add Customer</Link>

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && customers.length === 0 && <p>No customers yet.</p>}

      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            {customer.name} - {customer.phone}{" "}
            <Link to={`/customers/${customer.id}/edit`}>Edit</Link>{" "}
            <button onClick={() => handleDelete(customer)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default CustomersPage;