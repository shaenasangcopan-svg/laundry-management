import { BrowserRouter, Link, Route, Routes } from "react-router";
import AddCustomerPage from "./pages/AddCustomerPage";
import CustomerDetailsPage from "./pages/CustomerDetailsPage";
import CustomersPage from "./pages/CustomersPage";
import EditCustomerPage from "./pages/EditCustomerPage";
import HomePage from "./pages/HomePage";

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Home</Link> | <Link to="/customers">Customers</Link>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/customers" element={<CustomersPage />} />
        <Route path="/customers/new" element={<AddCustomerPage />} />
        <Route path="/customers/:id" element={<CustomerDetailsPage />} />
        <Route path="/customers/:id/edit" element={<EditCustomerPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;