import { SignIn } from '@clerk/clerk-react';
import { Shield } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <Shield className="w-8 h-8 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">SecureSync</h1>
          <p className="text-slate-400 mt-1 text-sm">Hardware Security Monitoring</p>
        </div>

        {/* Clerk SignIn */}
        <div className="flex justify-center">
          <SignIn routing="path" path="/login" />
        </div>
      </div>
    </div>
  );
}
