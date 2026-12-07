"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Camera, LogIn, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localRepository } from "@/lib/data/local-repository";

export default function LoginPage() {
  const router = useRouter();
  const [showCustom, setShowCustom] = useState(false);
  const [fullName, setFullName] = useState("Andi Pratama");
  const [email, setEmail] = useState("andi.pratama@dokum.id");

  const handleGoogleDemoLogin = () => {
    localRepository.loginGoogleDemo(fullName, email);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <Card className="w-full max-w-md border-slate-200 shadow-sm">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4F46E5] text-white shadow-sm">
            <Camera className="h-6 w-6" />
          </div>
          <div className="flex justify-center">
            <Badge variant="secondary" className="gap-1 text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4F46E5]" />
              Mode Lokal (Siap Firebase Auth)
            </Badge>
          </div>
          <CardTitle className="font-heading text-2xl font-bold">
            Masuk ke Dokum
          </CardTitle>
          <CardDescription>
            Satu klik dengan akun Google untuk mengelola event, rundown live, dan galeri
            dokumentasi tim.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <Button
            type="button"
            size="lg"
            onClick={handleGoogleDemoLogin}
            className="w-full gap-2"
          >
            <LogIn className="h-4 w-4" />
            Masuk dengan Google (Demo SSO)
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowCustom((v) => !v)}
              className="text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-800 hover:underline"
            >
              {showCustom ? "Sembunyikan akun demo" : "Ubah nama/email akun demo"}
            </button>
          </div>

          {showCustom && (
            <div className="space-y-3 rounded-xl border bg-slate-50 p-3">
              <div className="space-y-1.5">
                <Label htmlFor="login-name" className="text-xs">
                  Nama Lengkap
                </Label>
                <Input
                  id="login-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-white"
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
                  className="bg-white"
                />
              </div>
            </div>
          )}

          <div className="border-t pt-4 text-center text-xs text-slate-500">
            Fotografer lapangan tanpa akun? Buka portal{" "}
            <Link href="/join/TECHFEST26" className="font-semibold text-[#4F46E5] underline">
              /join/TECHFEST26
            </Link>
            .
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
