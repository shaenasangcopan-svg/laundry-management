import { useEffect, useState } from "react";
import { deleteLaundry, getLaundries, type LaundryWithCustomer } from "../api";
import { Link } from "react-router";

function LaundryPage() {
  // Memory
  const [laundries, setLaundries] = useState<LaundryWithCustomer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Actions
  useEffect(() => {
    getLaundries()
      .then((data) => setLaundries(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(laundry: LaundryWithCustomer) {
    if (!window.confirm(`Delete the laundry of ${laundry.customerName}?`)) return;
    setError("");

    try {
      await deleteLaundry(laundry.id);
      setLaundries(await getLaundries());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  // What shows on the screen
  return (
    <main>
      <h1>Laundry</h1>
<Link to="/laundry/new">Add Laundry</Link>
      {loading && <p>Loading...</p>}
      {error && <p>{error}</p>}
      {!loading && !error && laundries.length === 0 && <p>No laundry found.</p>}

      <ul>
        {laundries.map((laundry) => (
          <li key={laundry.id}>
            <strong>{laundry.customerName}</strong>
            {laundry.serviceType} - {laundry.weightKg} kg - ₱{laundry.totalPrice} - {laundry.status} -{" "}
            {laundry.isPaid ? "Paid" : "Not paid"} - Due: {laundry.dueDate ?? "None"}
            <button onClick={() => handleDelete(laundry)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default LaundryPage;