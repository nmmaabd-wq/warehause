import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import {
  LayoutDashboard, Warehouse, Boxes, Package,
  ArrowDownToLine, ArrowUpFromLine,
  DollarSign, TrendingUp, TrendingDown,
  BarChart3, Users, Handshake, Settings,
  ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useUIStore } from '@shared/store/uiStore';
import { useAuthStore } from '@shared/store/authStore';

interface NavItem {
  path: string;
  labelKey: string;
  icon: React.ReactNode;
  children?: NavItem[];
}

const NAV_ITEMS: NavItem[] = [
  { path: '/dashboard',    labelKey: 'nav.dashboard',    icon: <LayoutDashboard size={18} /> },
  {
    path: '/warehouse', labelKey: 'nav.warehouse', icon: <Warehouse size={18} />,
    children: [
      { path: '/warehouse/products', labelKey: 'nav.products', icon: <Boxes size={15} /> },
      { path: '/warehouse/stock',    labelKey: 'nav.stock',    icon: <Package size={15} /> },
      { path: '/warehouse/income',   labelKey: 'nav.income',   icon: <ArrowDownToLine size={15} /> },
      { path: '/warehouse/outcome',  labelKey: 'nav.outcome',  icon: <ArrowUpFromLine size={15} /> },
    ],
  },
  {
    path: '/finance', labelKey: 'nav.finance', icon: <DollarSign size={18} />,
    children: [
      { path: '/finance/analytics', labelKey: 'nav.analytics',  icon: <BarChart3 size={15} /> },
      { path: '/finance/income',    labelKey: 'nav.incomeList',  icon: <TrendingUp size={15} /> },
      { path: '/finance/expense',   labelKey: 'nav.expenseList', icon: <TrendingDown size={15} /> },
    ],
  },
  { path: '/employees',      labelKey: 'nav.employees',      icon: <Users size={18} /> },
  { path: '/counterparties', labelKey: 'nav.counterparties', icon: <Handshake size={18} /> },
  { path: '/settings',       labelKey: 'nav.settings',       icon: <Settings size={18} /> },
];

function NavItemComponent({ item, collapsed }: { item: NavItem; collapsed: boolean }) {
  const { t } = useTranslation();
  const location = useLocation();
  const isGroupActive = location.pathname.startsWith(item.path);

  if (item.children) {
    return (
      <div>
        <div className={clsx(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
          collapsed ? 'justify-center' : '',
          isGroupActive ? 'theme-text' : 'theme-text-muted',
        )}>
          <span className="shrink-0">{item.icon}</span>
          {!collapsed && <span className="flex-1 truncate">{t(item.labelKey)}</span>}
        </div>
        {!collapsed && (
          <div className="ml-3 mt-0.5 pl-4 border-l border-[var(--border)] space-y-0.5">
            {item.children.map((child) => (
              <NavLink
                key={child.path}
                to={child.path}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150',
                    isActive
                      ? 'text-brand-400 bg-brand-600/15 font-medium'
                      : 'theme-text-muted hover:theme-text hover:theme-bg-muted',
                  )
                }
              >
                <span className="shrink-0">{child.icon}</span>
                <span className="truncate">{t(child.labelKey)}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      title={collapsed ? t(item.labelKey) : undefined}
      className={({ isActive }) =>
        clsx(
          'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
          isActive ? 'text-brand-400 bg-brand-600/15' : 'theme-text-muted hover:theme-text hover:theme-bg-muted',
          collapsed && 'justify-center',
        )
      }
    >
      <span className="shrink-0">{item.icon}</span>
      {!collapsed && <span className="flex-1 truncate">{t(item.labelKey)}</span>}
    </NavLink>
  );
}

export function Sidebar() {
  const { sidebarOpen, sidebarCollapsed, toggleSidebarCollapsed, setSidebarOpen } = useUIStore();
  const { user } = useAuthStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={clsx(
        'fixed left-0 top-0 h-screen z-40 flex flex-col',
        'theme-bg-card border-r border-[var(--border)]',
        'transition-all duration-300 ease-in-out',
        sidebarCollapsed ? 'w-[70px]' : 'w-[240px]',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}>
        {/* Logo */}
        <div className={clsx(
          'flex items-center h-16 px-4 border-b border-[var(--border)] shrink-0',
          sidebarCollapsed ? 'justify-center' : 'gap-3',
        )}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shrink-0 shadow-sm">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          {!sidebarCollapsed && (
            <div>
              <p className="text-sm font-bold theme-text leading-tight">ERP Lite</p>
              <p className="text-xs theme-text-muted leading-tight">Business Platform</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin">
          {NAV_ITEMS.map((item) => (
            <NavItemComponent key={item.path} item={item} collapsed={sidebarCollapsed} />
          ))}
        </nav>

        {/* User info */}
        {user && !sidebarCollapsed && (
          <div className="px-3 py-3 border-t border-[var(--border)] shrink-0">
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:theme-bg-muted transition-colors cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-brand-600/25 border border-brand-500/30 flex items-center justify-center shrink-0">
                <span className="text-brand-400 text-sm font-semibold">{user.fullName.charAt(0).toUpperCase()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium theme-text truncate">{user.fullName}</p>
                <p className="text-xs theme-text-muted truncate capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        )}

        {/* Collapse toggle */}
        <button
          onClick={toggleSidebarCollapsed}
          className="hidden lg:flex items-center justify-center h-10 border-t border-[var(--border)] theme-text-muted hover:theme-text hover:theme-bg-muted transition-colors shrink-0"
          title={sidebarCollapsed ? "Kengaytirish" : "Yig'ish"}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>
    </>
  );
}
