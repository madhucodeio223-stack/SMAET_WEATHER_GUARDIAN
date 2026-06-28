import { useState } from "react";
import { useLocation } from "wouter";
import { useRegister, useVerifyOtp } from "@workspace/api-client-react";
import { Wind, ArrowLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

type Step = "details" | "otp";

export function Register() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>("details");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", city: "New York" });

  const register = useRegister({
    mutation: {
      onSuccess() {
        setStep("otp");
        setError("");
      },
      onError(err: any) {
        setError(err?.data?.error ?? "Registration failed");
      },
    },
  });

  const verifyOtp = useVerifyOtp({
    mutation: {
      onSuccess(data) {
        localStorage.setItem("wg_token", data.token);
        localStorage.setItem("wg_user", JSON.stringify(data.user));
        navigate("/");
      },
      onError(err: any) {
        setError(err?.data?.error ?? "Invalid or expired code");
      },
    },
  });

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    register.mutate({ data: { name: form.name, email: form.email, phone, city: form.city } });
  }

  function handleOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    verifyOtp.mutate({ data: { phone, otp } });
  }

  function resend() {
    setError("");
    register.mutate({ data: { name: form.name, email: form.email, phone, city: form.city } });
  }

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-teal-500/20 border border-teal-500/30 mb-4">
            <Wind className="w-7 h-7 text-teal-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Weather Guardian</h1>
          <p className="text-slate-400 mt-1 text-sm">Start monitoring your local weather</p>
        </div>

        <Card className="bg-slate-800/60 border-slate-700/60 backdrop-blur-sm">
          <CardContent className="p-6">
            {step === "details" ? (
              <>
                <h2 className="text-lg font-semibold text-white mb-1">Create your account</h2>
                <p className="text-slate-400 text-sm mb-5">We'll send a verification code to your phone</p>

                {error && (
                  <div className="mb-4 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-slate-300 text-sm">Full name</Label>
                    <Input placeholder="Jane Smith" required {...field("name")} className="bg-slate-900/60 border-slate-600 text-white placeholder:text-slate-500 focus:border-teal-500" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300 text-sm">Email address</Label>
                    <Input type="email" placeholder="you@example.com" required {...field("email")} className="bg-slate-900/60 border-slate-600 text-white placeholder:text-slate-500 focus:border-teal-500" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300 text-sm">Phone number</Label>
                    <Input
                      type="tel"
                      placeholder="+1 555 000 0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="bg-slate-900/60 border-slate-600 text-white placeholder:text-slate-500 focus:border-teal-500"
                    />
                    <p className="text-xs text-slate-500">Include country code, e.g. +91 for India</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-slate-300 text-sm">City</Label>
                    <Input placeholder="Chennai, New York, London..." required {...field("city")} className="bg-slate-900/60 border-slate-600 text-white placeholder:text-slate-500 focus:border-teal-500" />
                    <p className="text-xs text-slate-500">We'll auto-detect your precise district and coordinates</p>
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-500 text-white font-medium"
                    disabled={register.isPending}
                  >
                    {register.isPending ? "Creating account..." : "Create account"}
                  </Button>
                </form>

                <p className="mt-5 text-center text-sm text-slate-400">
                  Already have an account?{" "}
                  <button onClick={() => navigate("/login")} className="text-teal-400 hover:text-teal-300 font-medium">
                    Sign in
                  </button>
                </p>
              </>
            ) : (
              <>
                <button
                  onClick={() => { setStep("details"); setOtp(""); setError(""); }}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-slate-300 text-sm mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>

                <h2 className="text-lg font-semibold text-white mb-1">Verify your phone</h2>
                <p className="text-slate-400 text-sm mb-5">
                  A 6-digit code was sent to <span className="text-teal-400 font-medium">{phone}</span>
                </p>

                {error && (
                  <div className="mb-4 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}

                <form onSubmit={handleOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-slate-300 text-sm">Verification code</Label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder="123456"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      required
                      maxLength={6}
                      className="bg-slate-900/60 border-slate-600 text-white placeholder:text-slate-500 focus:border-teal-500 text-center text-xl tracking-widest"
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-teal-600 hover:bg-teal-500 text-white font-medium"
                    disabled={verifyOtp.isPending || otp.length < 6}
                  >
                    {verifyOtp.isPending ? "Verifying..." : "Verify and sign in"}
                  </Button>
                </form>

                <div className="mt-4 text-center">
                  <button
                    onClick={resend}
                    disabled={register.isPending}
                    className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-300 mx-auto"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Resend code
                  </button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
