import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Globe, Shield, Building2, Bell, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { Select } from '@shared/components/ui/Select';
import { useUIStore } from '@shared/store/uiStore';
import { useAuthStore } from '@shared/store/authStore';
import i18n from '@shared/i18n';
import type { Language, Theme } from '@shared/types';
import { clsx } from 'clsx';

const SECTIONS = [
  { id: 'profile', label: 'Profil', icon: <Building2 size={16} /> },
  { id: 'company', label: 'Kompaniya', icon: <Building2 size={16} /> },
  { id: 'appearance', label: "Ko'rinish", icon: <Sun size={16} /> },
  { id: 'notifications', label: 'Bildirishnomalar', icon: <Bell size={16} /> },
  { id: 'security', label: 'Xavfsizlik', icon: <Shield size={16} /> },
];

const LANGUAGE_OPTIONS = [
  { value: 'uz-latin', label: "O'zbek (Lotin)" },
  { value: 'uz-cyrillic', label: 'Ўзбек (Кирилл)' },
  { value: 'ru', label: 'Русский' },
];

const CURRENCY_OPTIONS = [
  { value: 'uzs', label: "So'm (UZS)" },
  { value: 'usd', label: 'Dollar (USD)' },
  { value: 'eur', label: 'Euro (EUR)' },
];

const STOCK_METHOD_OPTIONS = [
  { value: 'FIFO', label: 'FIFO — Birinchi kirgan, birinchi chiqadi' },
  { value: 'LIFO', label: 'LIFO — Oxirgi kirgan, birinchi chiqadi' },
];

export function SettingsPage() {
  const { t } = useTranslation();
  const { theme, setTheme, language, setLanguage } = useUIStore();
  const { user } = useAuthStore();
  const [activeSection, setActiveSection] = useState('profile');

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
  });

  const [companyForm, setCompanyForm] = useState({
    name: 'Мой Бизнес ООО',
    address: 'Toshkent sh., Mirzo Ulugbek t., 15',
    phone: '+998901234567',
    email: 'info@mybusiness.uz',
    inn: '123456789',
  });

  const [systemForm, setSystemForm] = useState({
    currency: 'uzs',
    stockMethod: 'FIFO',
    lowStockThreshold: '10',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [telegramForm, setTelegramForm] = useState({
    botToken: '',
    chatId: '',
  });

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    toast.success('Til o\'zgartirildi');
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    toast.success(newTheme === 'dark' ? 'Qorong\'u rejim yoqildi' : 'Yorug\' rejim yoqildi');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Parollar mos kelmaydi');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('Parol kamida 6 ta belgi bo\'lishi kerak');
      return;
    }
    toast.success('Parol o\'zgartirildi');
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold theme-text">{t('settings.title')}</h1>
        <p className="text-sm theme-text-muted mt-0.5">Tizim sozlamalarini boshqaring</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {/* Sidebar nav */}
        <div className="lg:w-52 shrink-0">
          <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-2">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={clsx(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  activeSection === section.id
                    ? 'bg-brand-600/15 text-brand-400'
                    : 'theme-text-muted hover:theme-text hover:bg-white/5',
                )}
              >
                {section.icon}
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeSection === 'profile' && (
            <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-semibold theme-text">Profil ma'lumotlari</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 border border-brand-600/20 flex items-center justify-center">
                  <span className="text-brand-400 font-bold text-2xl">
                    {user?.fullName?.charAt(0) || 'A'}
                  </span>
                </div>
                <div>
                  <p className="font-semibold theme-text">{user?.fullName}</p>
                  <p className="text-sm theme-text-muted capitalize">{user?.role}</p>
                  <Button variant="ghost" size="xs" className="mt-1">Rasm yuklash</Button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="To'liq ismi"
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                />
                <Input
                  label="Email"
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                />
              </div>
              <Button onClick={() => toast.success('Profil saqlandi')} leftIcon={<Save size={15} />}>
                Saqlash
              </Button>
            </div>
          )}

          {activeSection === 'company' && (
            <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-semibold theme-text">Kompaniya ma'lumotlari</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label={t('settings.companyName')} value={companyForm.name} onChange={(e) => setCompanyForm((p) => ({ ...p, name: e.target.value }))} containerClassName="sm:col-span-2" />
                <Input label={t('settings.companyPhone')} value={companyForm.phone} onChange={(e) => setCompanyForm((p) => ({ ...p, phone: e.target.value }))} />
                <Input label={t('settings.companyEmail')} type="email" value={companyForm.email} onChange={(e) => setCompanyForm((p) => ({ ...p, email: e.target.value }))} />
                <Input label={t('settings.companyINN')} value={companyForm.inn} onChange={(e) => setCompanyForm((p) => ({ ...p, inn: e.target.value }))} />
                <Input label={t('settings.companyAddress')} value={companyForm.address} onChange={(e) => setCompanyForm((p) => ({ ...p, address: e.target.value }))} />
              </div>
              <div className="border-t border-[var(--border)] pt-4 space-y-4">
                <h3 className="text-sm font-medium theme-text-secondary">Tizim sozlamalari</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select label={t('settings.currency')} value={systemForm.currency} onChange={(e) => setSystemForm((p) => ({ ...p, currency: e.target.value }))} options={CURRENCY_OPTIONS} />
                  <Select label={t('settings.stockMethod')} value={systemForm.stockMethod} onChange={(e) => setSystemForm((p) => ({ ...p, stockMethod: e.target.value }))} options={STOCK_METHOD_OPTIONS} />
                  <Input label={t('settings.lowStockThreshold') + ' (%)'} type="number" value={systemForm.lowStockThreshold} onChange={(e) => setSystemForm((p) => ({ ...p, lowStockThreshold: e.target.value }))} hint="Minimal qoldiq chegarasi foizi" />
                </div>
              </div>
              <Button onClick={() => toast.success('Saqlandi')} leftIcon={<Save size={15} />}>Saqlash</Button>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 space-y-6">
              <h2 className="text-base font-semibold theme-text">Ko'rinish</h2>

              {/* Theme */}
              <div>
                <p className="text-sm font-medium theme-text-secondary mb-3">{t('settings.theme')}</p>
                <div className="grid grid-cols-2 gap-3 max-w-xs">
                  {(['dark', 'light'] as Theme[]).map((t_) => (
                    <button
                      key={t_}
                      onClick={() => handleThemeChange(t_)}
                      className={clsx(
                        'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                        theme === t_
                          ? 'border-brand-500 bg-brand-600/10'
                          : 'border-[var(--border)] hover:border-white/20',
                      )}
                    >
                      {t_ === 'dark' ? <Moon size={20} className="theme-text-secondary" /> : <Sun size={20} className="text-amber-400" />}
                      <span className="text-sm theme-text-secondary">{t_ === 'dark' ? 'Qorong\'u' : 'Yorug\''}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Language */}
              <div>
                <p className="text-sm font-medium theme-text-secondary mb-3 flex items-center gap-2">
                  <Globe size={16} className="theme-text-muted" />{t('settings.language')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-sm">
                  {LANGUAGE_OPTIONS.map((lang) => (
                    <button
                      key={lang.value}
                      onClick={() => handleLanguageChange(lang.value as Language)}
                      className={clsx(
                        'px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all text-left',
                        language === lang.value
                          ? 'border-brand-500 bg-brand-600/10 text-brand-400'
                          : 'border-[var(--border)] theme-text-secondary hover:border-white/20',
                      )}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 space-y-6">
              <h2 className="text-base font-semibold theme-text">{t('settings.notifications')}</h2>
              <div className="space-y-4">
                <div className="p-4 theme-bg-muted rounded-xl border border-[var(--border)]">
                  <h3 className="text-sm font-medium theme-text mb-3 flex items-center gap-2">
                    <span>📱</span> {t('settings.telegramBot')}
                  </h3>
                  <div className="space-y-3">
                    <Input
                      label={t('settings.telegramToken')}
                      value={telegramForm.botToken}
                      onChange={(e) => setTelegramForm((p) => ({ ...p, botToken: e.target.value }))}
                      placeholder="1234567890:AAF..."
                      hint="BotFather dan olingan token"
                    />
                    <Input
                      label={t('settings.telegramChatId')}
                      value={telegramForm.chatId}
                      onChange={(e) => setTelegramForm((p) => ({ ...p, chatId: e.target.value }))}
                      placeholder="-1001234567890"
                      hint="Guruh yoki kanal ID"
                    />
                  </div>
                  <Button size="sm" className="mt-3" onClick={() => toast.success('Telegram bot ulantirildi')}>
                    Ulash va tekshirish
                  </Button>
                </div>

                {/* Notification toggles */}
                <div className="space-y-3">
                  {[
                    { label: 'Kam qoldiq ogohlantirishlari', enabled: true },
                    { label: 'Yangi qarz vujudga kelganda', enabled: true },
                    { label: 'Kunlik hisobot', enabled: false },
                    { label: 'Muddati o\'tgan qarzlar', enabled: true },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 theme-bg-muted rounded-xl border border-[var(--border)]">
                      <span className="text-sm theme-text-secondary">{item.label}</span>
                      <button
                        className={clsx(
                          'w-10 h-6 rounded-full border-2 transition-all relative',
                          item.enabled ? 'bg-brand-600 border-brand-600' : 'theme-bg-base border-[var(--border)]',
                        )}
                      >
                        <span className={clsx(
                          'absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all',
                          item.enabled ? 'left-4.5' : 'left-0.5',
                        )} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="theme-bg-card border border-[var(--border)] rounded-2xl p-6 space-y-5">
              <h2 className="text-base font-semibold theme-text">{t('settings.security')}</h2>
              <form onSubmit={handlePasswordChange} className="space-y-4 max-w-sm">
                <Input
                  label={t('settings.currentPassword')}
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))}
                  required
                />
                <Input
                  label={t('settings.newPassword')}
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))}
                  hint="Kamida 6 ta belgi"
                  required
                />
                <Input
                  label={t('settings.confirmPassword')}
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                  required
                />
                <Button type="submit" leftIcon={<Shield size={15} />}>
                  {t('settings.changePassword')}
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
