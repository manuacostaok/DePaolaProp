import { getSession } from "@/lib/session";
import { logout } from "@/app/admin/login/actions";
import { MenuList } from "@/components/admin/nav";
import { PageHeader } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { secondaryNav } from "@/lib/admin-nav";

export default async function MorePage() {
  const session = await getSession();

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Más" subtitle={session?.name} />
      <MenuList items={secondaryNav(session?.role === "ADMINISTRADOR")} />
      <form action={logout} className="mt-4">
        <Button type="submit" variant="outline" className="w-full">Cerrar sesión</Button>
      </form>
    </div>
  );
}
