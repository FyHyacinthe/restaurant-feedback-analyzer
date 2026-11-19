import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const future = { v7_startTransition: true, v7_relativeSplatPath: true };

export function renderWithRouter(ui, { route = '/' } = {}) {
  return render(
    <MemoryRouter initialEntries={[route]} future={future}>
      {ui}
    </MemoryRouter>,
  );
}
