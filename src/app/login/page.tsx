"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { AuthField } from "@/components/auth/auth-field";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Incorrect email or password.");
      return;
    }

    router.push(searchParams.get("callbackUrl") ?? "/profile");
    router.refresh();
  };

  return (
    <div className="w-full max-w-sm">
      <span className="text-[11px] uppercase tracking-luxury text-gold">Welcome Back</span>
      <h1 className="mt-3 font-serif text-4xl text-ink">Sign In</h1>

      <form onSubmit={handleSubmit} className="mt-10 space-y-5">
        <AuthField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
        <AuthField
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
        />

        {error && <p className="text-sm text-red-400">{error}</p>}

        <LuxuryButton type="submit" size="md" className="w-full" disabled={loading}>
          {loading ? "Signing In…" : "Sign In"}
        </LuxuryButton>
      </form>

      <p className="mt-8 text-sm text-gray-soft">
        New to RAGO?{" "}
        <Link href="/signup" className="text-gold hover:text-champagne transition-colors">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-40 pb-24 px-6 flex items-center justify-center">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
