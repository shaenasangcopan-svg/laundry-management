import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { getCustomer, updateCustomer } from "../api";

function EditCustomerPage() {
  const { id } = useParams();
  const customerId = Number(id);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getCustomer(customerId)
      .then((customer) => {
        setName(customer.name);
        setPhone(customer.phone);
        setAddress(customer.address ?? "");
        setLoaded(true);
      })
      .catch((err: Error) => setError(err.message));
  }, [customerId]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!name.trim() || !phone.trim()) {
      setError("Please enter a name and phone number.");
      return;
    }

    try {
      await updateCustomer(customerId, { name, phone, address });
      navigate("/customers");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <main>
      <h1>Edit Customer</h1>

      {!loaded && !error && <p>Loading...</p>}
      {error && <p>{error}</p>}

      {loaded && (
        <form onSubmit={handleSubmit}>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input placeholder="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
          <button type="submit">Save</button>
        </form>
      )}
    </main>
  );
}

export default EditCustomerPage;