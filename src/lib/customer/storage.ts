import {
  emptyCheckoutValues,
  type CheckoutFormData,
} from "@/lib/validations/checkout";

export const CUSTOMER_STORAGE_KEY = "sabrile-customer-v1";

export interface StoredCustomer {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  cep: string;
  house_number: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  complement?: string;
}

type Listener = () => void;

const listeners = new Set<Listener>();
let cached: StoredCustomer | null | undefined;

function isStoredCustomer(value: unknown): value is StoredCustomer {
  if (!value || typeof value !== "object") return false;
  const v = value as StoredCustomer;
  return Boolean(v.id && v.customer_email && v.customer_name);
}

export function readStoredCustomer(): StoredCustomer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isStoredCustomer(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function subscribeStoredCustomer(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStoredCustomerSnapshot(): StoredCustomer | null {
  if (cached === undefined) {
    cached = readStoredCustomer();
  }
  return cached;
}

export function getStoredCustomerServerSnapshot(): StoredCustomer | null {
  return null;
}

export function saveStoredCustomer(customer: StoredCustomer) {
  if (typeof window === "undefined") return;
  cached = customer;
  localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
  listeners.forEach((l) => l());
}

export function storedCustomerToForm(
  customer: StoredCustomer,
): CheckoutFormData {
  return {
    ...emptyCheckoutValues,
    customer_name: customer.customer_name,
    customer_phone: customer.customer_phone,
    customer_email: customer.customer_email,
    cep: customer.cep,
    house_number: customer.house_number,
    street: customer.street ?? "",
    neighborhood: customer.neighborhood ?? "",
    city: customer.city ?? "",
    state: customer.state ?? "",
    complement: customer.complement ?? "",
  };
}