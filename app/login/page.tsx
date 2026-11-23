import { Brand } from "@/components/brand";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/app/actions/auth";
import { isAdmin } from "@/lib/auth";
import { readConfig } from "@/lib/config";

export default async function LoginPage() {
  if (!readConfig().adminKeyHash) redirect("/setup");
  if (await isAdmin()) redirect("/");

  return (
    <main className="auth-page mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-6 py-24">
      <p className="brand"><Brand /></p>
      <h1 className="mt-4 text-3xl tracking-tight">登录部署控制台</h1>
      <p className="mt-3 text-sm text-muted-foreground">使用管理员密钥管理仓库和部署</p>
      <ActionForm action={loginAction} className="mt-10 flex flex-col gap-4">
        <Input
          aria-label="管理员密钥"
          name="key"
          type="password"
          autoComplete="current-password"
          placeholder="管理员密钥"
          required
        />
        <Button type="submit">登录</Button>
      </ActionForm>
    </main>
  );
}
