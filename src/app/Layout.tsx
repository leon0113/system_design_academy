import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { SearchDialog } from './SearchDialog';
import { Sidebar } from './Sidebar';

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;
    if (menuOpen && !drawer.open) drawer.showModal();
    if (!menuOpen && drawer.open) drawer.close();
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((event.key === 'k' && (event.ctrlKey || event.metaKey)) || (event.key === '/' && !typing)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2">
        মূল লেখায় যাও
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center gap-2 px-3 sm:px-5">
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-surface-2 lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Menu খোলো"
          >
            <Icon name="menu" />
          </button>
          <Link to="/" className="flex items-center gap-2 font-bold">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-accent text-surface">
              <Icon name="server" size={16} />
            </span>
            <span className="whitespace-nowrap"><span className="sm:hidden">SD Academy</span><span className="hidden sm:inline">System Design Academy</span></span>
          </Link>
          <div className="flex-1" />
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 items-center gap-2 rounded-md border border-line bg-surface px-3 text-muted hover:text-ink"
            aria-label="Search (Ctrl+K)"
          >
            <Icon name="search" size={18} />
            <span className="hidden sm:inline">খোঁজো</span>
            <kbd className="hidden rounded border border-line px-1 font-mono text-xs md:inline">Ctrl K</kbd>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto flex max-w-[90rem]">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 overflow-y-auto border-r border-line px-3 py-5 lg:block">
          <Sidebar />
        </aside>
        <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>

      <dialog
        ref={drawerRef}
        onClose={() => setMenuOpen(false)}
        onClick={(event) => {
          if (event.target === drawerRef.current) setMenuOpen(false);
        }}
        className="m-0 h-full max-h-none w-[min(20rem,88vw)] max-w-none bg-bg p-0 text-ink backdrop:bg-black/40"
        aria-label="Menu"
      >
        <div className="flex h-14 items-center justify-between border-b border-line px-3">
          <span className="font-bold">Menu</span>
          <button type="button" onClick={() => setMenuOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-surface-2" aria-label="Menu বন্ধ করো">
            <Icon name="close" />
          </button>
        </div>
        <div className="overflow-y-auto px-3 py-4">
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </div>
      </dialog>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ScrollRestoration />
    </div>
  );
}
