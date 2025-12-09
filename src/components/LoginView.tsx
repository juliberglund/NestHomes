import { useState } from 'react';
import { Home, Mail, Lock } from 'lucide-react';

interface LoginViewProps {
  onLogin: (email: string, name: string) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      alert('Vänligen fyll i både email och lösenord');
      return;
    }
    
    if (!email.includes('@')) {
      alert('Vänligen ange en giltig e-postadress');
      return;
    }
    
    onLogin(email.trim(), email.split('@')[0]);
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 max-w-md mx-auto"
      style={{ backgroundColor: '#1f2a44' }}
    >
      <div className="w-full space-y-6">
        {/* Logo */}
        <div className="text-center mb-8">
          <div 
            className="w-24 h-24 rounded-3xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' }}
          >
            <Home size={48} className="text-white" strokeWidth={2.5} />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">NestHomes</h1>
          <p className="text-slate-300">Omsorgshantering för personal</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-2xl p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Logga in</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                E-post
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="din.epost@exempel.se"
                  className="w-full pl-12 pr-4 py-3 border-2 border-blue-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Lösenord
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••"
                  className="w-full pl-12 pr-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Glömt lösenord?
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl text-white font-semibold transition-all active:scale-95 shadow-lg"
            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)' }}
          >
            Logga in
          </button>

          <p className="text-center text-sm text-slate-500 pt-2">
            Demo: Använd valfri e-post och lösenord (min 6 tecken)
          </p>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-slate-400 pt-4">
          © 2024 NestHomes. All rights reserved.
        </p>
      </div>
    </div>
  );
}
