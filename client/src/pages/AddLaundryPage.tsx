import { useNavigate } from "react-router";
import { createLaundry, type LaundryInput } from "../api";
import LaundryForm from "../components/LaundryForm";

function AddLaundryPage() {
  const navigate = useNavigate();

  async function handleSave(input: LaundryInput) {
    await createLaundry(input);
    navigate("/laundry");
  }

  return (
    <main>
      <h1>Add Laundry</h1>
      <LaundryForm onSave={handleSave} />
    </main>
  );
}

export default AddLaundryPage;