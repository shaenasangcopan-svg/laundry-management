const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string | null;
}

export interface CustomerInput {
  name: string;
  phone: string;
  address: string;
}

// Every request goes through here
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Could not reach the server.");
  }

  if (res.status === 204) return undefined as T;

  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}

export const getCustomers = (search = "") =>
  request<Customer[]>(`/customers?search=${encodeURIComponent(search)}`);

export const getCustomer = (id: number) => request<Customer>(`/customers/${id}`);

export const createCustomer = (input: CustomerInput) =>
  request<Customer>("/customers", { method: "POST", body: JSON.stringify(input) });

export const updateCustomer = (id: number, input: CustomerInput) =>
  request<Customer>(`/customers/${id}`, { method: "PUT", body: JSON.stringify(input) });

export const deleteCustomer = (id: number) =>
  request<void>(`/customers/${id}`, { method: "DELETE" });

export interface DashboardSummary {
  totalCustomers: number;
  totalLaundry: number;
  readyLaundry: number;
  unpaidTotal: string;
}

export const getDashboard = () => request<DashboardSummary>("/dashboard");

export interface Laundry {
  id: number;
  customerId: number;
  serviceType: string;
  weightKg: string;
  pricePerKg: string;
  totalPrice: string;
  status: string;
  isPaid: number;
  dueDate: string | null;
  createdAt: string;
}

export const getCustomerLaundries = (id: number) =>
  request<Laundry[]>(`/customers/${id}/laundries`);

export interface LaundryWithCustomer extends Laundry {
  customerName: string;
}

export const getLaundries = () => request<LaundryWithCustomer[]>("/laundries");

export const deleteLaundry = (id: number) =>
  request<void>(`/laundries/${id}`, { method: "DELETE" });

export interface LaundryInput {
  customerId: number;
  serviceType: string;
  weightKg: number;
  pricePerKg: number;
  status: string;
  isPaid: boolean;
  dueDate: string | null;
}

export const getLaundry = (id: number) => request<LaundryWithCustomer>(`/laundries/${id}`);

export const createLaundry = (input: LaundryInput) =>
  request<LaundryWithCustomer>("/laundries", { method: "POST", body: JSON.stringify(input) });

export const updateLaundry = (id: number, input: LaundryInput) =>
  request<LaundryWithCustomer>(`/laundries/${id}`, { method: "PUT", body: JSON.stringify(input) });