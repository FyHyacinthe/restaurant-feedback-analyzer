import { useState } from 'react';
import { Inbox, Send } from 'lucide-react';
import Button from '../components/ui/Button';
import SentimentBadge from '../components/ui/SentimentBadge';
import AspectBadge from '../components/ui/AspectBadge';
import { Card, CardTitle } from '../components/ui/Card';
import { Input, Textarea } from '../components/ui/Field';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';

const swatches = [
  { name: 'ink', hex: '#0B1F3A', cls: 'bg-ink' },
  { name: 'muted', hex: '#5B6B7F', cls: 'bg-muted' },
  { name: 'primary', hex: '#2557A7', cls: 'bg-primary' },
  { name: 'primary-hover', hex: '#1B4486', cls: 'bg-primary-hover' },
  { name: 'primary-soft', hex: '#E8EFFA', cls: 'bg-primary-soft' },
  { name: 'page', hex: '#F5F7FA', cls: 'bg-page' },
  { name: 'line', hex: '#DCE3EC', cls: 'bg-line' },
  { name: 'positif', hex: '#1F8A5B', cls: 'bg-positif' },
  { name: 'neutre', hex: '#B7791F', cls: 'bg-neutre' },
  { name: 'negatif', hex: '#C0392B', cls: 'bg-negatif' },
];

function Section({ title, children }) {
  return (
    <section className="grid gap-4 border-t border-line py-8 lg:grid-cols-[220px_1fr] lg:gap-10">
      <h2 className="eyebrow pt-1">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default function Catalogue() {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    if (text.trim().length < 10) {
      setError("Écrivez au moins 10 caractères pour lancer l'analyse.");
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
      <p className="eyebrow">Page temporaire</p>
      <h1 className="mt-1 text-3xl font-bold">Catalogue des composants</h1>
      <p className="mt-2 max-w-prose text-muted">
        Design system du Restaurant Feedback Analyzer. Cette page sera supprimée avant la PR.
      </p>

      <div className="mt-8">
        <Section title="Palette">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {swatches.map((s) => (
              <li key={s.name}>
                <div className={`h-12 rounded border border-line ${s.cls}`} />
                <p className="mt-1.5 text-sm font-medium">{s.name}</p>
                <p className="text-xs tabular-nums text-muted">{s.hex}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Typographie">
          <p className="text-3xl font-bold">Titre de page, 30 px</p>
          <p className="mt-2 text-xl font-semibold">Titre de section, 20 px</p>
          <p className="mt-2">Texte courant, 16 px. Lisible sur mobile comme sur grand écran.</p>
          <p className="mt-2 text-sm text-muted">Texte secondaire, 14 px.</p>
          <p className="mt-4 text-4xl font-semibold tabular-nums">1 250</p>
          <p className="text-sm text-muted">Métrique en chiffres tabulaires</p>
        </Section>

        <Section title="Boutons">
          <div className="flex flex-wrap items-center gap-3">
            <Button icon={Send}>Analyser</Button>
            <Button variant="secondary">Secondaire</Button>
            <Button variant="ghost">Discret</Button>
            <Button size="sm">Petit</Button>
            <Button disabled>Désactivé</Button>
            <Button loading>Analyse en cours</Button>
          </div>
        </Section>

        <Section title="Sentiment global">
          <div className="flex flex-wrap gap-2">
            <SentimentBadge sentiment="positif" />
            <SentimentBadge sentiment="neutre" />
            <SentimentBadge sentiment="negatif" />
          </div>
        </Section>

        <Section title="Sentiment par aspect">
          <div className="flex flex-wrap gap-2">
            <AspectBadge aspect="nourriture" sentiment="positif" />
            <AspectBadge aspect="service" sentiment="negatif" />
            <AspectBadge aspect="temps_attente" sentiment="negatif" />
            <AspectBadge aspect="portions" sentiment="positif" />
          </div>
        </Section>

        <Section title="Cartes">
          <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
            <Card>
              <CardTitle>Satisfaction globale</CardTitle>
              <p className="mt-2 text-sm text-muted">
                Contenu d'une carte : bordure fine 1 px, coins de 8 px, aucune ombre.
              </p>
            </Card>
            <Card>
              <p className="eyebrow">Total d'avis</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums">1 250</p>
            </Card>
          </div>
        </Section>

        <Section title="Champs">
          <div className="grid max-w-xl gap-4">
            <Textarea
              label="Votre avis"
              placeholder="Décrivez votre repas : plats, service, attente, prix…"
              hint="Quelques phrases suffisent."
              maxLength={1000}
              value={text}
              onChange={(e) => setText(e.target.value)}
              error={error}
            />
            <Input
              label="Note (optionnelle)"
              type="number"
              min="1"
              max="5"
              placeholder="De 1 à 5"
            />
            <div>
              <Button icon={Send} loading={loading} onClick={validate}>
                Tester la validation
              </Button>
            </div>
          </div>
        </Section>

        <Section title="Chargement">
          <div className="max-w-md space-y-3" role="status" aria-label="Chargement en cours">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-24 w-full" />
          </div>
        </Section>

        <Section title="État vide">
          <EmptyState
            icon={Inbox}
            title="Aucun avis analysé pour le moment"
            description="Les avis envoyés depuis la page Analyser apparaîtront ici."
            action={<Button size="sm">Analyser un avis</Button>}
          />
        </Section>

        <Section title="État d'erreur">
          <ErrorState onRetry={() => {}} />
        </Section>
      </div>
    </main>
  );
}
