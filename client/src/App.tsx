import { useEffect, useState } from "react";

interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string | null;
}

function App() {
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    fetch("http://localhost:3000/api/customers")
      .then((res) => res.json())
      .then((data: Customer[]) => setCustomers(data));
  }, []);

  return (
    <main>
      <h1>Customers</h1>
      <ul>
        {customers.map((customer) => (
          <li key={customer.id}>
            {customer.name} - {customer.phone}
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;