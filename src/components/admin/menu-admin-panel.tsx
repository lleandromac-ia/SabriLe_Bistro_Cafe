"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  createMenuItemAction,
  deleteMenuItemAction,
  updateMenuItemAction,
} from "@/app/actions/menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatBRL } from "@/lib/utils/currency";
import type { MenuItem } from "@/lib/types/database";
import {
  menuItemSchema,
  type MenuItemFormData,
} from "@/lib/validations/menu-item";

function emptyDefaults(): MenuItemFormData {
  return {
    name: "",
    description: "",
    price: "",
    category: "prato",
    image_url: "",
    active: true,
  };
}

function itemToForm(item: MenuItem): MenuItemFormData {
  return {
    name: item.name,
    description: item.description ?? "",
    price: Number(item.price).toFixed(2).replace(".", ","),
    category: item.category,
    image_url: item.image_url ?? "",
    active: item.active,
  };
}

export function MenuAdminPanel({ items }: { items: MenuItem[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: emptyDefaults(),
  });

  const startCreate = () => {
    setEditingId(null);
    form.reset(emptyDefaults());
    setMessage(null);
    setError(null);
  };

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    form.reset(itemToForm(item));
    setMessage(null);
    setError(null);
  };

  const onSubmit = form.handleSubmit(async (data) => {
    setMessage(null);
    setError(null);
    const result = editingId
      ? await updateMenuItemAction(editingId, data)
      : await createMenuItemAction(data);

    if (!result.success) {
      setError(result.error ?? "Erro ao salvar.");
      return;
    }

    setMessage(editingId ? "Item atualizado." : "Item cadastrado.");
    if (!editingId) {
      form.reset(emptyDefaults());
    }
    router.refresh();
  });

  const handleDelete = async (item: MenuItem) => {
    const ok = window.confirm(`Excluir "${item.name}"? Esta ação não pode ser desfeita.`);
    if (!ok) return;
    const result = await deleteMenuItemAction(item.id);
    if (!result.success) {
      setError(result.error ?? "Erro ao excluir.");
      return;
    }
    if (editingId === item.id) startCreate();
    setMessage("Item excluído.");
    router.refresh();
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Itens do cardápio</h2>
          <Button variant="secondary" size="sm" onClick={startCreate}>
            Novo
          </Button>
        </div>

        {items.length === 0 ? (
          <p className="text-neutral-600">Nenhum item cadastrado ainda.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-neutral-100 p-3"
              >
                <div>
                  <p className="font-semibold text-neutral-900">
                    {item.name}{" "}
                    <span className="text-xs font-normal text-neutral-500">
                      ({item.category})
                    </span>
                  </p>
                  <p className="text-sm text-neutral-600">
                    {formatBRL(Number(item.price))} ·{" "}
                    {item.active ? "Ativo" : "Inativo"}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => startEdit(item)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDelete(item)}>
                    Excluir
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold">
          {editingId ? "Editar item" : "Cadastrar item"}
        </h2>
        <form onSubmit={onSubmit} className="space-y-3">
          <Input label="Nome *" {...form.register("name")} error={form.formState.errors.name?.message} />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-800">
            Descrição
            <textarea
              className="min-h-24 rounded-xl border border-neutral-200 px-3 py-2 text-base"
              {...form.register("description")}
            />
          </label>
          <Input
            label="Preço (ex.: 29,90) *"
            {...form.register("price")}
            error={form.formState.errors.price?.message}
          />
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-800">
            Categoria *
            <select
              className="min-h-11 rounded-xl border border-neutral-200 px-3"
              {...form.register("category")}
            >
              <option value="prato">Prato</option>
              <option value="bebida">Bebida</option>
            </select>
          </label>
          <Input
            label="URL da foto"
            {...form.register("image_url")}
            error={form.formState.errors.image_url?.message}
            placeholder="https://..."
          />
          <label className="flex items-center gap-2 text-sm text-neutral-800">
            <input type="checkbox" {...form.register("active")} />
            Item ativo no cardápio do cliente
          </label>

          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {message ? <p className="text-sm text-green-700">{message}</p> : null}

          <Button type="submit" size="lg" className="w-full" disabled={form.formState.isSubmitting}>
            {editingId ? "Salvar alterações" : "Cadastrar"}
          </Button>
        </form>
      </section>
    </div>
  );
}