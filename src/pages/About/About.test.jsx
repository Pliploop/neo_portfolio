import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import About from './About';
import { papers } from '../../data/papers';
import { featuredPapers } from '../../data/paperUtils';

function renderAbout() {
  return render(<MemoryRouter><About /></MemoryRouter>);
}

test('hero shows the name as the only h1', () => {
  renderAbout();
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 1, name: 'Julien Guinot' })).toBeInTheDocument();
});

test('hero shows selected research and links to the research tab', () => {
  renderAbout();
  const researchLinks = screen.getAllByRole('link', { name: /research/i });
  expect(researchLinks.some((a) => a.getAttribute('href') === '/academia')).toBe(true);
  featuredPapers(papers).forEach((p) => {
    expect(screen.getByRole('heading', { level: 3, name: p.title })).toBeInTheDocument();
  });
});

test('bio lists supervisors', () => {
  renderAbout();
  expect(screen.getByText('Prof. George Fazekas, Elio Quinton')).toBeInTheDocument();
});

test('resume shows experience and education, switches tabs, and expands detailed rows', async () => {
  renderAbout();
  const tabs = screen.getByRole('tablist', { name: 'Background' });
  expect(within(tabs).getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText(/Show \d+ earlier roles/i)).toBeInTheDocument();

  await userEvent.click(within(tabs).getByRole('tab', { name: 'Experience' }));
  expect(within(tabs).getByRole('tab', { name: 'Experience' })).toHaveAttribute('aria-selected', 'true');

  const row = screen.getByRole('button', { name: /Universal Music Group/i });
  await userEvent.click(row);
  expect(row).toHaveAttribute('aria-expanded', 'true');
});

test('portrait has alt text', () => {
  renderAbout();
  expect(screen.getByAltText('Julien Guinot')).toBeInTheDocument();
});

test('every education and experience row shows a dithered logo', async () => {
  renderAbout();
  const { educationData, experienceData } = await import('../../data/education');
  await userEvent.click(screen.getByRole('tab', { name: 'Education' }));
  expect(screen.getAllByTestId('org-logo')).toHaveLength(educationData.length);
  await userEvent.click(screen.getByRole('tab', { name: 'Experience' }));
  expect(screen.getAllByTestId('org-logo')).toHaveLength(experienceData.length);
  screen.getAllByTestId('org-logo').forEach((el) => expect(el.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true'));
});

test('timeline renders without duplicate React keys in any tab', async () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  renderAbout();
  await userEvent.click(screen.getByRole('tab', { name: 'Experience' }));
  await userEvent.click(screen.getByRole('tab', { name: 'Education' }));
  const keyWarnings = errors.mock.calls.filter(([msg]) => String(msg).includes('same key'));
  errors.mockRestore();
  expect(keyWarnings).toEqual([]);
});
