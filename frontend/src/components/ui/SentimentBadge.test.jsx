import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SentimentBadge from './SentimentBadge';
import AspectBadge from './AspectBadge';

describe('SentimentBadge', () => {
  it.each([
    ['positif', 'Positif'],
    ['neutre', 'Neutre'],
    ['negatif', 'Négatif'],
  ])('affiche libellé et icône pour %s', (key, label) => {
    const { container } = render(<SentimentBadge sentiment={key} />);
    expect(screen.getByText(label)).toBeInTheDocument();
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('ne rend rien pour un sentiment inconnu', () => {
    const { container } = render(<SentimentBadge sentiment="inconnu" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('AspectBadge', () => {
  it("affiche l'aspect, son sentiment et une icône", () => {
    const { container } = render(<AspectBadge aspect="temps_attente" sentiment="negatif" />);
    expect(screen.getByText("Temps d'attente")).toBeInTheDocument();
    expect(screen.getByText('Négatif')).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('ne gère que positif et négatif au niveau aspect', () => {
    const { container } = render(<AspectBadge aspect="prix" sentiment="neutre" />);
    expect(container).toBeEmptyDOMElement();
  });
});
