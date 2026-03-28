import { Outlet } from 'react-router-dom';
import { clsx } from 'clsx';
import { Sidebar } from '@widgets/Sidebar/Sidebar';
import { Header } from '@widgets/Header/Header';
import { GlobalSearch } from '@widgets/GlobalSearch/GlobalSearch';
import { useUIStore } from '@shared/store/uiStore';

export function MainLayout() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="min-h-screen theme-bg-base">
      <Sidebar />
      <Header />
      <GlobalSearch />

      <main className={clsx(
        'transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-[70px]' : 'lg:ml-[240px]',
        'pt-16',
      )}>
        <div className="p-4 md:p-6 min-h-[calc(100vh-64px)] animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
