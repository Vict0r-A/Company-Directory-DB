import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

jest.mock('../auth/AuthContext', () => ({
  useAuth: jest.fn()
}));

const mockedUseAuth = jest.requireMock('../auth/AuthContext').useAuth as jest.Mock;

describe('ProtectedRoute', () => {
  it('renders children when the user is authenticated', () => {
    mockedUseAuth.mockReturnValue({ isAuthenticated: true });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Private content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Private content')).toBeInTheDocument();
  });

  it('redirects to login when the user is not authenticated', () => {
    mockedUseAuth.mockReturnValue({ isAuthenticated: false });

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <div>Private content</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.queryByText('Private content')).not.toBeInTheDocument();
  });
});
