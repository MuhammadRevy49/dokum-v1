"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, ShieldCheck } from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localRepository } from "@/lib/data/local-repository";

export default function LoginPage() {
  const router = useRouter();
  const [showCustom, setShowCustom] = useState(false);
  const [fullName, setFullName] = useState("Andi Pratama");
  const [email, setEmail] = useState("andi.pratama@gmail.com");

  const handleGoogleDemoLogin = () => {
    localRepository.loginGoogleDemo(fullName, email);
    router.push("/dashboard");
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeIconButton />
      </div>

      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <DokumLogo />
          </div>
          <div className="flex justify-center">
            <Badge
              variant="secondary"
              className="gap-1.5 rounded-xl px-3 py-1 text-xs font-medium"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
              Mode Lokal (Siap Firebase Auth)
            </Badge>
          </div>
          <div className="space-y-1 pt-1">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
              Masuk ke DOKUM
            </h1>
            <p className="text-sm text-muted-foreground">
              Satu klik dengan akun Google untuk mengelola acara, rundown live, dan galeri
              dokumentasi tim.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Button
            type="button"
            size="lg"
            onClick={handleGoogleDemoLogin}
            className="h-11 w-full gap-2 rounded-full text-sm font-semibold shadow-xs"
          >
            <LogIn className="h-4 w-4" />
            Masuk dengan Google (Demo SSO)
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowCustom((v) => !v)}
              className="cursor-pointer text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              {showCustom ? "Sembunyikan akun demo" : "Ubah nama/email akun demo"}
            </button>
          </div>

          {showCustom && (
            <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-name" className="text-xs">
                  Nama Lengkap
                </Label>
                <Input
                  id="login-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-9 rounded-xl bg-background"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="login-email" className="text-xs">
                  Email Google
                </Label>
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 rounded-xl bg-background"
                />
              </div>
            </div>
          )}

          <div className="border-t border-border pt-4 text-center text-xs text-muted-foreground">
            Fotografer lapangan tanpa akun? Buka portal{" "}
            <Link
              href="/join/TECHFEST26"
              className="font-semibold text-[#0475B1] underline underline-offset-2 dark:text-[#2EBEF0]"
            >
              /join/TECHFEST26
            </Link>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
