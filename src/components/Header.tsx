import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  activeView: 'overview' | 'workspace';
  onSwitchView: (view: 'overview' | 'workspace') => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Header({ activeView, onSwitchView, onNavigateSection }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'education-types', label: 'Education Types' },
    { id: 'transition-programs', label: 'Transition' },
    { id: 'degree-programs', label: 'Degrees' },
    { id: 'learning-materials', label: 'Materials' },
    { id: 'provider-program', label: 'Providers' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    if (activeView !== 'overview') {
      onSwitchView('overview');
      setTimeout(() => onNavigateSection(id), 80);
    } else {
      onNavigateSection(id);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 dark:bg-zinc-950/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('overview');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
        >
          <span className="inline-flex flex-col gap-0.5" aria-hidden="true">
            <span className="block w-4 h-1 rounded-xs bg-[#E8341A]" />
            <span className="block w-4 h-1 rounded-xs bg-[#F5C518]" />
            <span className="block w-4 h-1 rounded-xs bg-[#2DB84B]" />
          </span>
          AlleStudia
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-300"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="hover:text-zinc-900 dark:hover:text-white hover:underline underline-offset-4 decoration-[#E8341A] decoration-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSwitchView(activeView === 'overview' ? 'workspace' : 'overview')}
            className="px-4 py-2 text-sm font-semibold text-white bg-[#E8341A] hover:bg-[#C42812] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeView === 'overview' ? 'Open Study Desk' : 'Browse Pathways'}
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-zinc-200 dark:border-zinc-800 bg-[#FAF9F7] dark:bg-zinc-950 px-6 py-4 flex flex-col gap-3">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="text-left py-2 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
