import { BrowserRouter, Link, Route, Routes } from "react-router";
import AddCustomerPage from "./pages/AddCustomerPage";
import CustomerDetailsPage from "./pages/CustomerDetailsPage";
import CustomersPage from "./pages/CustomersPage";
import EditCustomerPage from "./pages/EditCustomerPage";
import HomePage from "./pages/HomePage";
import LaundryPage from "./pages/LaundryPage";
import AddLaundryPage from "./pages/AddLaundryPage";

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link> | <Link to="/customers">Customers</Link> |{" "}
        <Link to="/laundry">Laundry</Link>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/new" element={<AddCustomerPage />} />
        <Route path="/customers/:id" element={<CustomerDetailsPage />} />
        <Route path="/customers/:id/edit" element={<EditCustomerPage />} />
        <Route path="/laundry" element={<LaundryPage />} />
        <Route path="/laundry/new" element={<AddLaundryPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;