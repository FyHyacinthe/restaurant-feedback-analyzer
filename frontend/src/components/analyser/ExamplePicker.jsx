import { EXAMPLES } from '../../lib/examples';

export default function ExamplePicker({ onPick }) {
  return (
    <section aria-labelledby="exemples-titre">
      <h2 id="exemples-titre" className="eyebrow">
        Exemples à essayer
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {EXAMPLES.map((ex) => (
          <li key={ex.id}>
            <button
              type="button"
              onClick={() => onPick(ex.text)}
              className="h-full w-full rounded-lg border border-line bg-surface p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary-soft"
            >
              <span className="block text-sm font-semibold">{ex.label}</span>
              <span className="mt-1 line-clamp-2 block text-sm text-muted">{ex.text}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
