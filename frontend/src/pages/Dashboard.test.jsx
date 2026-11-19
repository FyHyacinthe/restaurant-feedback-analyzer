import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import Dashboard from './Dashboard';
import { renderWithRouter } from '../test/utils';

describe('page Dashboard', () => {
  it('affiche le chargement puis les indicateurs', async () => {
    renderWithRouter(<Dashboard />);
    expect(screen.getByRole('status', { name: 'Chargement du tableau de bord' })).toBeInTheDocument();

    expect(await screen.findByText('Avis analysés')).toBeInTheDocument();
    expect(screen.getByText('44')).toBeInTheDocument();
    expect(screen.getByText(/48\s*%/)).toBeInTheDocument();
    expect(screen.getByText(/20\s*%/)).toBeInTheDocument();
    expect(screen.getByText(/32\s*%/)).toBeInTheDocument();
    expect(screen.getByText('21 avis')).toBeInTheDocument();
  });

  it('résume les aspects appréciés et critiqués pour les lecteurs d’écran', async () => {
    renderWithRouter(<Dashboard />);
    expect(
      await screen.findByRole('img', { name: /Aspects les plus appréciés : Nourriture 20, Service 9/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Aspects les plus critiqués : Service 7, Temps d'attente 7/ }),
    ).toBeInTheDocument();
  });

  it('problèmes récurrents : lien vers les avis filtrés', async () => {
    renderWithRouter(<Dashboard />);
    const link = await screen.findByRole('link', { name: 'Service' });
    expect(link).toHaveAttribute('href', '/avis?aspect=service&aspect_sentiment=negatif');
  });

  it("sélecteur de période : filtre l'évolution dans le temps", async () => {
    const user = userEvent.setup();
    renderWithRouter(<Dashboard />);
    await screen.findByText('Avis analysés');
    const table = screen.getByRole('table', { hidden: true, name: /Nombre d'avis par semaine/ });

    await user.click(screen.getByRole('button', { name: '4 semaines' }));
    expect(screen.getByRole('button', { name: '4 semaines' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(table).getAllByRole('row', { hidden: true })).toHaveLength(5); // en-tête + 4 semaines

    await user.click(screen.getByRole('button', { name: 'Tout' }));
    expect(within(table).getAllByRole('row', { hidden: true }).length).toBeGreaterThan(5);
  });

  it('affiche une erreur, puis permet de réessayer', async () => {
    const user = userEvent.setup();
    sessionStorage.setItem('mock_error', 'stats');
    renderWithRouter(<Dashboard />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Impossible de charger le tableau de bord');
    expect(alert).toHaveTextContent('Erreur simulée');

    sessionStorage.setItem('mock_error', 'off');
    await user.click(within(alert).getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByText('Avis analysés')).toBeInTheDocument();
  });

  it('affiche un état vide quand aucun avis n’est analysé', async () => {
    sessionStorage.setItem('mock_empty', 'on');
    renderWithRouter(<Dashboard />);
    expect(await screen.findByText('Aucun avis analysé pour le moment')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Analyser un avis' })).toHaveAttribute('href', '/');
  });
});
