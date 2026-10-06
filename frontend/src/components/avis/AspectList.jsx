import AspectBadge from '../ui/AspectBadge';

export default function AspectList({ aspects }) {
  if (!aspects?.length) {
    return <span className="text-sm text-muted">Aucun aspect détecté</span>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {aspects.map((a) => (
        <li key={a.aspect}>
          <AspectBadge aspect={a.aspect} sentiment={a.sentiment} />
        </li>
      ))}
    </ul>
  );
}
