import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { deleteCustomer, getCustomers, type Customer } from "../api";

function CustomersPage() {
  // Memory
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Actions
  useEffect(() => {
    getCustomers()
      .then((data) => setCustomers(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    try {
      setCustomers(await getCustomers(search));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete(customer: Customer) {
    if (!window.confirm(`Delete ${customer.name}?`)) return;
    setError("");

    try {
      await deleteCustomer(customer.id);
      setCustomers(await getCustomers(search));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  // What shows on the screen
  return (
    <main>
      <h1>Customers</h1>
      <Link to="/customers/new">Add Customer</Link>

      <form onSubmit={handleSearch}>
        <input
          placeholder="Search name or phone"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && customers.length === 0 && <p>No customers found.</p>}

      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            {customer.name} - {customer.phone}{" "}
            <Link to={`/customers/${customer.id}`}>View</Link>{" "}
            <Link to={`/customers/${customer.id}/edit`}>Edit</Link>{" "}
            <button onClick={() => handleDelete(customer)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default CustomersPage;