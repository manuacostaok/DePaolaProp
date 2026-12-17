import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "@/components/admin/login-form";

export default async function AdminLoginPage() {
  if (await getSession()) redirect("/admin");
  return <LoginForm />;
}
