import { cn } from '../../lib/cn';

export function Card({ as: Tag = 'div', className, children }) {
  return (
    <Tag className={cn('rounded-lg border border-line bg-surface p-4 md:p-5', className)}>
      {children}
    </Tag>
  );
}

export function CardTitle({ children, className }) {
  return <h2 className={cn('text-base font-semibold', className)}>{children}</h2>;
}
