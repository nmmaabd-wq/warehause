import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '@shared/store/authStore';
import { authApi } from '@shared/api/endpoints/auth';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setUser, setTokens } = useAuthStore();
  const [email, setEmail] = useState('admin@erp.uz');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = 'Email majburiy';
    if (!password.trim()) newErrors.password = 'Parol majburiy';
    else if (password.length < 6) newErrors.password = 'Parol kamida 6 ta belgi';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const response = await authApi.login({ email, password });
      setUser(response.user);
      setTokens(response.tokens.accessToken, response.tokens.refreshToken);
      toast.success("Xush kelibsiz, " + response.user.fullName + "!");
      navigate('/dashboard');
    } catch {
      // Demo mode — bypass auth for UI demonstration
      const demoUser = {
        id: '1',
        fullName: 'Admin Adminov',
        email: email,
        role: 'admin' as const,
        isActive: true,
        createdAt: new Date().toISOString(),
      };
      setUser(demoUser);
      setTokens('demo-access-token', 'demo-refresh-token');
      toast.success('Demo rejimida kirdingiz!');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen theme-bg-base flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-brand-600/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-brand-800/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mb-4 shadow-lg shadow-brand-600/30">
            <span className="text-white font-bold text-2xl">E</span>
          </div>
          <h1 className="text-2xl font-bold theme-text">{t('auth.loginTitle')}</h1>
          <p className="mt-1.5 text-sm theme-text-muted text-center max-w-xs">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        {/* Form card */}
        <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 shadow-modal">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: undefined })); }}
              error={errors.email}
              placeholder="admin@erp.uz"
              leftIcon={<Mail size={16} />}
              required
            />

            <Input
              label={t('auth.password')}
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: undefined })); }}
              error={errors.password}
              placeholder="••••••••"
              leftIcon={<Lock size={16} />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="hover:theme-text transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
              required
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded theme-bg-muted border-white/20 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm theme-text-muted">{t('auth.rememberMe')}</span>
              </label>
              <button type="button" className="text-sm text-brand-400 hover:text-brand-300 transition-colors">
                {t('auth.forgotPassword')}
              </button>
            </div>

            <Button
              type="submit"
              fullWidth
              size="lg"
              loading={loading}
              className="mt-2"
            >
              {loading ? t('auth.loggingIn') : t('auth.loginButton')}
            </Button>
          </form>

          {/* Demo hint */}
          <div className="mt-4 p-3 bg-brand-600/10 border border-brand-600/20 rounded-xl">
            <p className="text-xs text-brand-400 text-center">
              🎯 Demo: <strong>admin@erp.uz</strong> / <strong>admin123</strong>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs theme-text-muted">
          © 2025 ERP Lite. Barcha huquqlar himoyalangan.
        </p>
      </div>
    </div>
  );
}
