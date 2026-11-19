import { NavLink } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import Logo from './Logo';
import { NAV_ITEMS } from '../../lib/nav';
import { cn } from '../../lib/cn';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-stretch gap-5 px-4 md:h-16 md:px-8">
        <div className="flex items-center">
          <Logo />
        </div>

        <nav
          aria-label="Navigation principale"
          className="ml-1 hidden h-full border-l border-line pl-4 md:block"
        >
          <ul className="flex h-full gap-1">
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <li key={to} className="h-full">
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex h-full items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors',
                      isActive
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted hover:text-ink',
                    )
                  }
                >
                  <Icon size={16} aria-hidden="true" className="hidden lg:block" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {USE_MOCK && (
          <div className="ml-auto hidden items-center lg:flex">
            <span className="inline-flex items-center gap-1.5 rounded border border-line bg-page px-2.5 py-1 text-xs font-medium text-muted">
              <FlaskConical size={14} aria-hidden="true" />
              Données de démonstration
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
