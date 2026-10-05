import { Link, Route, Routes } from 'react-router-dom';
import { Frown, Meh, Smile } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const data = [
  { name: 'Positif', value: 902 },
  { name: 'Neutre', value: 174 },
  { name: 'Négatif', value: 174 },
];

const sentiments = [
  { label: 'Positif', Icon: Smile, cls: 'bg-positif-soft text-positif' },
  { label: 'Neutre', Icon: Meh, cls: 'bg-neutre-soft text-neutre' },
  { label: 'Négatif', Icon: Frown, cls: 'bg-negatif-soft text-negatif' },
];

function Test() {
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-bold md:text-3xl">Installation vérifiée</h1>
      <p className="text-muted">
        Tailwind 3, police IBM Plex Sans, icônes, graphique et routeur fonctionnent.
      </p>

      <div className="flex flex-wrap gap-2">
        {sentiments.map(({ label, Icon, cls }) => (
          <span
            key={label}
            className={`inline-flex items-center gap-1.5 rounded border border-line px-2.5 py-1 text-sm font-medium ${cls}`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </span>
        ))}
      </div>

      <div className="rounded-lg border border-line bg-surface p-4">
        <p className="text-sm text-muted">Total d’avis</p>
        <p className="text-4xl font-semibold tabular-nums">1 250</p>
        <div className="mt-4 h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="value" fill="#2557A7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Link
        to="/autre"
        className="inline-block rounded bg-primary px-4 py-2 font-medium text-white transition-colors hover:bg-primary-hover"
      >
        Tester le routeur
      </Link>
    </main>
  );
}

function Autre() {
  return (
    <main className="mx-auto max-w-3xl p-4 md:p-8">
      <p className="mb-4 font-medium">Le routeur fonctionne.</p>
      <Link to="/" className="text-primary underline">
        Retour
      </Link>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Test />} />
      <Route path="/autre" element={<Autre />} />
    </Routes>
  );
}
