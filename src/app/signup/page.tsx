"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { LuxuryButton } from "@/components/ui/luxury-button";
import { AuthField } from "@/components/auth/auth-field";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Something went wrong creating your account.");
        setLoading(false);
        return;
      }

      const result = await signIn("credentials", { email, password, redirect: false });
      setLoading(false);

      if (result?.error) {
        router.push("/login");
        return;
      }

      router.push("/profile");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-32 sm:pt-40 pb-24 px-6 flex items-center justify-center">
        <div className="w-full max-w-sm">
          <span className="text-[11px] uppercase tracking-luxury text-gold">Join RAGO</span>
          <h1 className="mt-3 font-serif text-4xl text-ink">Create Account</h1>

          <form onSubmit={handleSubmit} className="mt-10 space-y-5">
            <AuthField label="Full Name" value={name} onChange={setName} autoComplete="name" />
            <AuthField label="Email" type="email" value={email} onChange={setEmail} autoComplete="email" />
            <AuthField
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />
            <p className="text-xs text-gray-soft">At least 8 characters.</p>

            {error && <p className="text-sm text-red-400">{error}</p>}

            <LuxuryButton type="submit" size="md" className="w-full" disabled={loading}>
              {loading ? "Creating Account…" : "Create Account"}
            </LuxuryButton>
          </form>

          <p className="mt-8 text-sm text-gray-soft">
            Already have an account?{" "}
            <Link href="/login" className="text-gold hover:text-champagne transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
