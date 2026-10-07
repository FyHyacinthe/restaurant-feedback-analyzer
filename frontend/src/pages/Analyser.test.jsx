import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Analyser from './Analyser';

const analyserButton = () => screen.getByRole('button', { name: 'Analyser' });

describe('page Analyser', () => {
  it('refuse un avis vide et replace le focus sur le champ', async () => {
    const user = userEvent.setup();
    render(<Analyser />);
    await user.click(analyserButton());
    expect(await screen.findByText(/Écrivez votre avis avant de lancer/)).toBeInTheDocument();
    expect(screen.getByLabelText('Votre avis')).toHaveFocus();
  });

  it('refuse un avis trop court', async () => {
    const user = userEvent.setup();
    render(<Analyser />);
    await user.type(screen.getByLabelText('Votre avis'), 'Bof');
    await user.click(analyserButton());
    expect(await screen.findByText(/trop court/)).toBeInTheDocument();
  });

  it('analyse un exemple : sentiment global, aspects et explication', async () => {
    const user = userEvent.setup();
    render(<Analyser />);
    await user.click(screen.getByRole('button', { name: /Avis mitigé/ }));
    await user.click(analyserButton());

    const heading = await screen.findByRole('heading', { name: 'Négatif' });
    expect(heading).toHaveFocus();
    expect(screen.getByText(/70\s*%/)).toBeInTheDocument();
    expect(screen.getByText('Nourriture')).toBeInTheDocument();
    expect(screen.getByText("Temps d'attente")).toBeInTheDocument();
    expect(screen.getByText('Service')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pourquoi ce résultat ?' })).toBeInTheDocument();
    expect(screen.getAllByText('attendu').length).toBeGreaterThan(0);
  });

  it('affiche une erreur, puis permet de réessayer', async () => {
    const user = userEvent.setup();
    sessionStorage.setItem('mock_error', 'predict');
    render(<Analyser />);
    await user.type(
      screen.getByLabelText('Votre avis'),
      'Un accueil chaleureux, des plats savoureux et une addition raisonnable.',
    );
    await user.click(analyserButton());

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("L'analyse n'a pas abouti");
    expect(alert).toHaveTextContent('Erreur simulée');

    sessionStorage.setItem('mock_error', 'off');
    await user.click(within(alert).getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('heading', { name: 'Positif' })).toBeInTheDocument();
  });

  it('note optionnelle : activer puis retirer', async () => {
    const user = userEvent.setup();
    render(<Analyser />);
    const four = screen.getByRole('button', { name: '4 sur 5' });
    await user.click(four);
    expect(four).toHaveAttribute('aria-pressed', 'true');
    await user.click(four);
    expect(four).toHaveAttribute('aria-pressed', 'false');
  });
});
