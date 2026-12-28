import { BrowserRouter, Link, Route, Routes } from "react-router";
import CustomersPage from "./pages/CustomersPage";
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;