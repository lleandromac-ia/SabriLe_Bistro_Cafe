import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { Spinner } from "@/components/ui/spinner";

export const metadata = {
  title: "Login administrador — SabriLe",
};

function LoginFallback() {
  return (
    <div className="flex justify-center py-12">
      <Spinner />
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-10">
      <header className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-neutral-900">Área do administrador</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Entre com o usuário criado no Supabase Auth.
        </p>
      </header>
      <Suspense fallback={<LoginFallback />}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}