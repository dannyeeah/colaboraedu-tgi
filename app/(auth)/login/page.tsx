
import { LoginForm } from "./_components/LoginForm";
import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/get-active-session";

export default async function LoginPage() {
  const session = await getActiveSession();

  if (session) {
    redirect("/");
  }

  return <LoginForm />;
}
