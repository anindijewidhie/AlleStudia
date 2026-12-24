interface FooterProps {
  onSwitchView: (view: 'overview' | 'workspace') => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onSwitchView, onNavigateSection }: FooterProps) {
  return (
    <footer className="bg-[#FAF9F7] dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 py-12">
      <div className="max-w-[1280px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2 max-w-md">
          <div className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
            <span className="inline-flex flex-col gap-0.5" aria-hidden="true">
              <span className="block w-3.5 h-1 rounded-xs bg-[#E8341A]" />
              <span className="block w-3.5 h-1 rounded-xs bg-[#F5C518]" />
              <span className="block w-3.5 h-1 rounded-xs bg-[#2DB84B]" />
            </span>
            AlleStudia
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Open 24/7 year-round for ages 3 upward across all learning styles. Sister platform of{' '}
            <strong className="font-semibold text-zinc-800 dark:text-zinc-200">AlleRead</strong> and{' '}
            <strong className="font-semibold text-zinc-800 dark:text-zinc-200">AlleVision</strong> · Part of{' '}
            <strong className="font-semibold text-zinc-800 dark:text-zinc-200">AlleStar</strong>.
          </p>
        </div>

        <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('education-types'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            9 Education Types
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('academic-terms'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Term Calendars
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('transition-programs'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Transition Programs
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('degree-programs'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Degree Programs (18+)
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('learning-materials'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Materials
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('provider-program'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Providers (USD 2,000–2,500+/mo)
          </button>
          <button
            type="button"
            onClick={() => {
              onSwitchView('overview');
              setTimeout(() => onNavigateSection('inclusive-support'), 80);
            }}
            className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            Accessibility
          </button>
          <button
            type="button"
            onClick={() => onSwitchView('workspace')}
            className="hover:text-zinc-900 dark:hover:text-white font-semibold text-[#C42812] dark:text-[#F5C518] cursor-pointer"
          >
            Open Study Desk
          </button>
        </nav>
      </div>
    </footer>
  );
}
