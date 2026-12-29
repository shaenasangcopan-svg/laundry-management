import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCustomer, getCustomerLaundries, type Customer, type Laundry } from "../api";

function CustomerDetailsPage() {
  const { id } = useParams();
  const customerId = Number(id);

  // Memory
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [laundries, setLaundries] = useState<Laundry[]>([]);
  const [error, setError] = useState("");

  // Actions
  useEffect(() => {
    Promise.all([getCustomer(customerId), getCustomerLaundries(customerId)])
      .then(([customerData, laundryData]) => {
        setCustomer(customerData);
        setLaundries(laundryData);
      })
      .catch((err: Error) => setError(err.message));
  }, [customerId]);

  // What shows on the screen
  if (error) return <main><p>{error}</p></main>;
  if (!customer) return <main><p>Loading...</p></main>;

  return (
    <main>
      <h1>{customer.name}</h1>
      <p>Phone: {customer.phone}</p>
      <p>Address: {customer.address ?? "None"}</p>
      <Link to={`/customers/${customer.id}/edit`}>Edit Customer</Link>

      <h2>Laundry</h2>
      {laundries.length === 0 && <p>This customer has no laundry yet.</p>}

      <ul>
        {laundries.map((laundry) => (
          <li key={laundry.id}>
            {laundry.serviceType} - {laundry.weightKg} kg - ₱{laundry.totalPrice} - {laundry.status} -{" "}
            {laundry.isPaid ? "Paid" : "Not paid"}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default CustomerDetailsPage;