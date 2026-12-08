import { useState } from "react";
import { useRouter } from "next/router";
import { Zap, Stethoscope } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("priya.sharma@pcthims.com");
  const [password, setPassword] = useState("");

  // In a real app: POST to /api/auth/login, store the returned JWT
  // (e.g. in an httpOnly cookie), then redirect. Here we just simulate it.
  function handleSubmit(e) {
    e.preventDefault();
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <Zap size={18} className="text-white" fill="white" />
          </div>
          <span className="font-bold text-ink text-lg">PCT-HIMS</span>
        </div>

        <div className="bg-surface border border-border rounded-card shadow-card p-6">
          <div className="flex items-center gap-2 mb-1">
            <Stethoscope size={18} className="text-primary" />
            <h1 className="text-lg font-bold text-ink">Doctor Sign In</h1>
          </div>
          <p className="text-sm text-ink-faint mb-6">Access your OPD queue, patients and consultations.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-muted mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary-light focus:border-primary"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary text-white text-sm font-medium py-2.5 rounded-lg hover:bg-primary-dark transition-colors"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
