"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Lock, Eye, EyeOff, ShieldCheck, KeyRound } from "lucide-react";

type Step = "credentials" | "enroll" | "verify";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Datos de enrolamiento (primer uso)
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);

  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Credenciales incorrectas");
      setLoading(false);
      return;
    }

    // Password OK (AAL1). Consultar estado de 2FA.
    try {
      const res = await fetch("/api/admin/mfa/status");
      if (!res.ok) throw new Error();
      const { enrolled } = (await res.json()) as { enrolled: boolean };

      if (enrolled) {
        setStep("verify");
        setLoading(false);
        return;
      }

      // Primer uso: iniciar enrolamiento y mostrar QR
      const enrollRes = await fetch("/api/admin/mfa/enroll", { method: "POST" });
      if (!enrollRes.ok) {
        const data = await enrollRes.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo iniciar la configuración de 2FA.");
      }
      const enrollData = (await enrollRes.json()) as {
        factorId: string;
        qrDataUrl: string;
        secret: string;
      };
      setFactorId(enrollData.factorId);
      setQrDataUrl(enrollData.qrDataUrl);
      setSecret(enrollData.secret);
      setStep("enroll");
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Error verificando 2FA. Intenta de nuevo."
      );
      // Cerrar la sesión AAL1 parcial: sin 2FA no se permite entrar
      await supabase.auth.signOut();
    }
    setLoading(false);
  }

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (step === "enroll" && !factorId) return;
    setError("");
    setLoading(true);

    const endpoint = step === "enroll" ? "/api/admin/mfa/verify" : "/api/admin/mfa/challenge";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          step === "enroll" ? { factorId, code } : { code }
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Código incorrecto.");

      // Sesión en AAL2 → al panel
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Código incorrecto.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        {step === "credentials" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Admin</CardTitle>
              <CardDescription>Inicia sesión para acceder al panel</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCredentials} className="space-y-4">
                <div>
                  <Input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Ingresando..." : "Iniciar sesión"}
                </Button>
              </form>
            </CardContent>
          </>
        )}

        {step === "enroll" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <ShieldCheck className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Configura la verificación en 2 pasos</CardTitle>
              <CardDescription>
                Escanea el código QR con tu app de autenticación (Google Authenticator, Authy, 1Password,
                Microsoft Authenticator) e ingresa el código de 6 dígitos.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {qrDataUrl && (
                <div className="flex justify-center">
                  <div className="rounded-xl border border-border bg-white p-3">
                    <Image
                      src={qrDataUrl}
                      alt="Código QR de configuración 2FA"
                      width={200}
                      height={200}
                      unoptimized
                    />
                  </div>
                </div>
              )}
              {secret && (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-1">
                    O ingresa este código manualmente:
                  </p>
                  <code className="rounded bg-muted px-2 py-1 text-sm font-mono select-all break-all">
                    {secret}
                  </code>
                </div>
              )}
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="Código de 6 dígitos"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                  autoFocus
                  className="text-center text-lg tracking-[0.4em] font-mono"
                />
                {error && <p className="text-sm text-destructive text-center">{error}</p>}
                <Button type="submit" className="w-full" disabled={loading || code.length !== 6}>
                  {loading ? "Verificando..." : "Verificar y activar 2FA"}
                </Button>
              </form>
            </CardContent>
          </>
        )}

        {step === "verify" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <KeyRound className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl">Verificación en 2 pasos</CardTitle>
              <CardDescription>
                Ingresa el código de 6 dígitos de tu app de autenticación.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="Código de 6 dígitos"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                  autoFocus
                  className="text-center text-lg tracking-[0.4em] font-mono"
                />
                {error && <p className="text-sm text-destructive text-center">{error}</p>}
                <Button type="submit" className="w-full" disabled={loading || code.length !== 6}>
                  {loading ? "Verificando..." : "Verificar código"}
                </Button>
              </form>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
