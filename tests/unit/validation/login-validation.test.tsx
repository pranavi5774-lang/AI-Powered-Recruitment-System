// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Login } from '@/components/spa/auth/Login';

vi.mock('@/lib/store', () => ({
  useAuthStore: (selector: (state: { login: ReturnType<typeof vi.fn> }) => unknown) =>
    selector({ login: vi.fn() }),
  ROLE_HOME: { ADMIN: '#/admin', HR: '#/hr', CANDIDATE: '#/portal' },
}));

vi.mock('@/lib/router', () => ({
  useRouterStore: (selector: (state: { navigate: ReturnType<typeof vi.fn> }) => unknown) =>
    selector({ navigate: vi.fn() }),
}));

describe('login form Zod validation', () => {
  it('shows validation messages for malformed email and empty password without submitting', async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
  });
});