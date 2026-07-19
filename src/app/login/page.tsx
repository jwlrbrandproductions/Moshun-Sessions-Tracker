"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { Label, FieldError } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type FormValues = z.infer<typeof schema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  async function onSubmit(values: FormValues) {
    setError(null);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword(values);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push(searchParams.get("redirectTo") || "/admin/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm p-8" glow>
      <div className="flex justify-center mb-6">
        <Logo size="lg" />
      </div>
      <h1 className="text-center text-lg font-semibold text-foreground">Team sign in</h1>
      <p className="text-center text-sm text-muted mt-1 mb-6">Access the Moshun Sessions admin dashboard.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Label htmlFor="email" required>Email</Label>
          <Input id="email" type="email" placeholder="you@moshunsessions.com" {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="password" required>Password</Label>
          <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
          <FieldError>{errors.password?.message}</FieldError>
        </div>
        {error && (
          <p className="text-sm text-danger bg-danger/10 border border-danger/25 rounded-lg px-3 py-2">{error}</p>
        )}
        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Accounts are provisioned by a Moshun Sessions owner or admin in Supabase Auth.
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Suspense
        fallback={
          <div className="flex items-center gap-2 text-muted">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
