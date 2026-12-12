"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { maskCep, maskPhone } from "@/lib/utils/masks";
import type { CheckoutFormData } from "@/lib/validations/checkout";
import type { StoredCustomer } from "@/lib/customer/storage";

export interface CashbackSnapshot {
  available: number;
  pending: number;
}

export interface CheckoutProfile {
  customer: StoredCustomer;
  cashback: CashbackSnapshot;
}

function emptyCashback(): CashbackSnapshot {
  return { available: 0, pending: 0 };
}

export async function upsertCustomerAction(
  form: CheckoutFormData,
  existingId?: string | null,
): Promise<{ success: true; customer: StoredCustomer } | { success: false; error: string }> {
  try {
    const supabase = createAdminClient();
    const email = form.customer_email.trim().toLowerCase();
    const payload = {
      name: form.customer_name.trim(),
      phone: maskPhone(form.customer_phone),
      email,
      cep: maskCep(form.cep),
      house_number: form.house_number.trim(),
      street: form.street.trim(),
      neighborhood: form.neighborhood.trim(),
      city: form.city.trim(),
      state: form.state.trim().toUpperCase(),
      complement: form.complement?.trim() || null,
    };

    const { data: byEmail } = await supabase
      .from("customers")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    const id = byEmail?.id ?? existingId ?? crypto.randomUUID();

    const { error } = byEmail
      ? await supabase.from("customers").update(payload).eq("id", byEmail.id)
      : await supabase.from("customers").insert({ id, ...payload });

    if (error) {
      console.error(error);
      return { success: false, error: "Não foi possível salvar seu cadastro." };
    }

    return {
      success: true,
      customer: {
        id: byEmail?.id ?? id,
        customer_name: payload.name,
        customer_phone: payload.phone,
        customer_email: payload.email,
        cep: payload.cep,
        house_number: payload.house_number,
        street: payload.street,
        neighborhood: payload.neighborhood,
        city: payload.city,
        state: payload.state,
        complement: payload.complement ?? "",
      },
    };
  } catch (err) {
    console.error(err);
    return { success: false, error: "Cadastro de cliente indisponível no momento." };
  }
}

export async function getCashbackSnapshotAction(
  customerId: string,
): Promise<CashbackSnapshot> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("orders")
      .select("status, cashback_earned, cashback_applied, cashback_available_at")
      .eq("customer_id", customerId);

    if (error || !data) {
      if (error) console.error(error);
      return emptyCashback();
    }

    const now = Date.now();
    let earnedReady = 0;
    let pending = 0;
    let applied = 0;

    for (const row of data) {
      if (row.status === "cancelado") continue;
      applied += Number(row.cashback_applied ?? 0);
      const earned = Number(row.cashback_earned ?? 0);
      const availableAt = row.cashback_available_at
        ? new Date(row.cashback_available_at).getTime()
        : 0;
      if (availableAt && availableAt <= now) {
        earnedReady += earned;
      } else {
        pending += earned;
      }
    }

    const available = Math.max(0, Math.round((earnedReady - applied) * 100) / 100);
    return {
      available,
      pending: Math.round(pending * 100) / 100,
    };
  } catch (err) {
    console.error(err);
    return emptyCashback();
  }
}

export async function getCheckoutProfileAction(
  customerId: string,
  email: string,
): Promise<CheckoutProfile | null> {
  try {
    const supabase = createAdminClient();
    const normalized = email.trim().toLowerCase();
    const { data, error } = await supabase
      .from("customers")
      .select("id, name, phone, email, cep, house_number, street, neighborhood, city, state, complement")
      .eq("id", customerId)
      .eq("email", normalized)
      .maybeSingle();

    if (error || !data) {
      if (error) console.error(error);
      return null;
    }

    const cashback = await getCashbackSnapshotAction(data.id);
    return {
      customer: {
        id: data.id,
        customer_name: data.name,
        customer_phone: data.phone,
        customer_email: data.email,
        cep: data.cep,
        house_number: data.house_number,
        street: data.street ?? "",
        neighborhood: data.neighborhood ?? "",
        city: data.city ?? "",
        state: data.state ?? "",
        complement: data.complement ?? "",
      },
      cashback,
    };
  } catch (err) {
    console.error(err);
    return null;
  }
}