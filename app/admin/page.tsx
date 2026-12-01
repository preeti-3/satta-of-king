import { redirect } from "next/navigation";
import AdminContentEditor from "@/components/admin-content-editor";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getHomePageData } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  return <AdminContentEditor initialData={await getHomePageData()} />;
}
