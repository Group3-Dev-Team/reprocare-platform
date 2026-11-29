import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import { DemoPublicFeedback, hasDemoPublicFeedback } from '../components/DemoPublicFeedback';

it('applies only to the two flagged demonstration facilities', () => {
  expect(hasDemoPublicFeedback({ slug: '01-reprocare-demo-hospital', is_demo: true })).toBe(true);
  expect(hasDemoPublicFeedback({ slug: '02-reprocare-demo-medical-centre', is_demo: true })).toBe(true);
  expect(hasDemoPublicFeedback({ slug: '01-reprocare-demo-hospital', is_demo: false })).toBe(false);
  expect(hasDemoPublicFeedback({ slug: 'kenyatta-national-hospital-nairobi', is_demo: true })).toBe(false);
});

it('shows labelled nonzero counts for every source and filters by source', () => {
  const onWrittenCount = vi.fn();
  const { container } = render(<MemoryRouter><DemoPublicFeedback onWrittenCount={onWrittenCount} /></MemoryRouter>);
  const tiles = container.querySelectorAll('.xsummary-tile');
  expect(tiles).toHaveLength(4);
  tiles.forEach((tile) => {
    expect(Number(tile.querySelector('strong').textContent.replace(/,/g, ''))).toBeGreaterThan(0);
    expect(within(tile).getByText('Illustrative demonstration data')).toBeInTheDocument();
  });
  expect(onWrittenCount).toHaveBeenCalledWith(expect.objectContaining({ facility: expect.any(Number) }));
  expect(onWrittenCount.mock.calls.at(-1)[0].facility).toBeGreaterThan(0);

  fireEvent.click(screen.getByRole('button', { name: 'TikTok' }));
  expect(container.querySelectorAll('.xpost')).toHaveLength(1);
  expect(container.querySelector('.xpost-tiktok')).not.toBeNull();
  expect(screen.getByText(/TikTok examples for this fictional facility/)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Instagram' }));
  expect(screen.getByText(/simulated functionality/, { selector: 'h3' })).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Google' }));
  expect(screen.getByText(/not a real Google Maps rating/)).toBeInTheDocument();
  expect(container.querySelectorAll('.xc-rating')).toHaveLength(2);

  fireEvent.click(screen.getByRole('button', { name: 'Facebook' }));
  expect(container.querySelectorAll('.xpost-facebook')).toHaveLength(2);
  expect(container.querySelectorAll('.xc-reply').length).toBeGreaterThan(0);
});
