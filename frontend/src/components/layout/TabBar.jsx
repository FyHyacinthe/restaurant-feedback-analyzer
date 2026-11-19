import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../lib/nav';
import { cn } from '../../lib/cn';

// Navigation mobile : barre d'onglets en bas d'écran (zone du pouce)
export default function TabBar() {
  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-4">
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 border-t-2 text-xs font-medium transition-colors',
                  isActive ? 'border-primary text-primary' : 'border-transparent text-muted',
                )
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
