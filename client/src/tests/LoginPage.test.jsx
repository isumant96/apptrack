import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import LoginPage from '../pages/LoginPage';
import { AuthContext } from '../context/AuthContext';

function renderLogin(login = vi.fn().mockResolvedValue()) {
  render(
    <AuthContext.Provider value={{ user: null, loading: false, login }}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </AuthContext.Provider>
  );
  return { login, user: userEvent.setup() };
}

describe('LoginPage', () => {
  it('shows validation errors and does not submit an empty form', async () => {
    const { login, user } = renderLogin();
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Email is required')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('rejects an invalid email address', async () => {
    const { login, user } = renderLogin();
    await user.type(screen.getByLabelText('Email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'whatever1');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('submits valid credentials', async () => {
    const { login, user } = renderLogin();
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'Password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    await waitFor(() =>
      expect(login).toHaveBeenCalledWith({ email: 'test@example.com', password: 'Password123' })
    );
  });

  it('shows the error message returned by the API', async () => {
    const apiError = { response: { status: 401, data: { error: { message: 'Invalid email or password' } } } };
    const { user } = renderLogin(vi.fn().mockRejectedValue(apiError));
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  });
});
