import Link from "next/link";
import type { Metadata } from "next";

import { signIn } from "@/lib/actions/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const { error, message, next } = await searchParams;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to your HAWP workspace.</CardDescription>
      </CardHeader>
      <CardContent>
        {message === "check-email" && (
          <p className="bg-accent text-accent-foreground mb-4 rounded-md px-3 py-2 text-sm">
            Check your email to confirm your account, then sign in.
          </p>
        )}
        {error && (
          <p className="bg-destructive/10 text-destructive mb-4 rounded-md px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <form action={signIn} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next ?? "/dashboard"} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@hiy.agency"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <SubmitButton className="mt-2 w-full">Sign in</SubmitButton>
        </form>
        <p className="text-muted-foreground mt-6 text-center text-sm">
          Don&rsquo;t have an account?{" "}
          <Link href="/signup" className="text-foreground underline underline-offset-4">
            Create one
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
