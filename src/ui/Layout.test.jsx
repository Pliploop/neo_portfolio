import React, { useEffect, useState } from 'react';
import { render, act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useSearchParams } from 'react-router-dom';
import Layout from './Layout';

function LatePage() {
  const [ready, setReady] = useState(false);
  useEffect(() => { const id = setTimeout(() => setReady(true), 300); return () => clearTimeout(id); }, []);
  return ready ? <section id="contact">contact</section> : <p>loading</p>;
}

function FilterPage() {
  const [params, setParams] = useSearchParams();
  return (
    <>
      <button type="button" onClick={() => setParams({ filter: 'oral' })}>Filter</button>
      <button type="button" onClick={() => setParams({ post: 'hello' })}>Open post</button>
      <span>{params.toString()}</span>
    </>
  );
}

test('scrolls to a hash target that only appears after the page mounts', async () => {
  vi.useFakeTimers();
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  render(<MemoryRouter initialEntries={['/about#contact']}><Layout><LatePage /></Layout></MemoryRouter>);
  expect(scroll).not.toHaveBeenCalled();
  await act(async () => { vi.advanceTimersByTime(350); });
  await act(async () => { vi.advanceTimersByTime(300); });
  expect(scroll).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});

test('keeps scroll position when filter search params change, but scrolls on blog post change', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  render(<MemoryRouter initialEntries={['/academia']}><Layout><FilterPage /></Layout></MemoryRouter>);
  expect(scrollTo).toHaveBeenCalledTimes(1);

  await userEvent.click(screen.getByRole('button', { name: 'Filter' }));
  expect(scrollTo).toHaveBeenCalledTimes(1);

  await userEvent.click(screen.getByRole('button', { name: 'Open post' }));
  expect(scrollTo).toHaveBeenCalledTimes(2);
  scrollTo.mockRestore();
});
