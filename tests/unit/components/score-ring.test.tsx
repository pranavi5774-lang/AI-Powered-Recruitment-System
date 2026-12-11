// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScoreRing } from '@/components/spa/shared/ScoreRing';

describe('ScoreRing', () => {
  it('exposes an accessible percentage for normalized scores', () => {
    render(<ScoreRing value={0.8} label="final score" />);

    expect(screen.getByRole('meter', { name: 'final score' })).toHaveAttribute('aria-valuenow', '80');
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('clamps out-of-range values and renders N/A for missing scores', () => {
    const { rerender } = render(<ScoreRing value={150} />);
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '100');

    rerender(<ScoreRing value={null} />);
    expect(screen.getByText('N/A')).toBeInTheDocument();
  });
});