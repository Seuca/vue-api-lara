import axios from "axios";
import type { Customer } from "../types/Customer";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/ld+json",
    Accept: "application/ld+json",
  },
});

/* GET (con filtros + paginación) */
export async function getCustomers(
  page = 1,
  name = ""
): Promise<{ items: Customer[]; total: number }> {
  const { data } = await api.get("/customers", {
    params: {
      page,
      name,
    },
  });

  return {
    items: data["member"],
    total: data["totalItems"],
  };
}

/* POST */
export async function createCustomer(customer: Partial<Customer>) {
  const { data } = await api.post("/customers", customer);
  return data;
}

/* PATCH */
export async function updateCustomer(id: number, customer: Partial<Customer>) {
  const { data } = await api.patch(
    `/customers/${id}`,
    customer,
    {
      headers: {
        "Content-Type": "application/merge-patch+json",
      },
    }
  );
  return data;
}

/* DELETE */
export async function deleteCustomer(id: number) {
  await api.delete(`/customers/${id}`);
}
