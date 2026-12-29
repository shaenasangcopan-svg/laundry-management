import { useEffect, useState } from "react";
import { getDashboard, type DashboardSummary } from "../api";

function HomePage() {
  // Memory
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");

  // Actions
  useEffect(() => {
    getDashboard()
      .then((data) => setSummary(data))
      .catch((err: Error) => setError(err.message));
  }, []);

  // What shows on the screen
  return (
    <main>
      <h1>Laundry Management System</h1>

      {!summary && !error && <p>Loading...</p>}
      {error && <p>{error}</p>}

      {summary && (
       <ul className="cards">
          <li>Customers: {summary.totalCustomers}</li>
          <li>Total laundry: {summary.totalLaundry}</li>
          <li>Ready for pickup: {summary.readyLaundry}</li>
          <li>Unpaid: ₱{summary.unpaidTotal}</li>
        </ul>
      )}
    </main>
  );
}

export default HomePage;