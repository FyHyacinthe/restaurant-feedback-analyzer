export default function PageHeader({ eyebrow, title, description }) {
  return (
    <header className="mb-6 border-b border-line pb-5 md:mb-8">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-1 text-2xl font-bold md:text-3xl">{title}</h1>
      {description && <p className="mt-2 max-w-prose text-muted">{description}</p>}
    </header>
  );
}
