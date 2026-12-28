import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { createCustomer } from "../api";

function AddCustomerPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim()) {
      setError("Please enter a name and phone number.");
      return;
    }

    try {
      await createCustomer({ name, phone, address });
      navigate("/customers");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main>
      <h1>Add Customer</h1>

      <form onSubmit={handleSubmit}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <button type="submit">Save</button>
      </form>

      {error && <p>{error}</p>}
    </main>
  );
}

export default AddCustomerPage;