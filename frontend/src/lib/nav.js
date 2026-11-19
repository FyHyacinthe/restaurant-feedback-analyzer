import { Activity, LayoutDashboard, MessageSquareText, PenLine } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/', label: 'Analyser', Icon: PenLine, end: true },
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/avis', label: 'Avis', Icon: MessageSquareText },
  { to: '/monitoring', label: 'Monitoring', Icon: Activity },
];
