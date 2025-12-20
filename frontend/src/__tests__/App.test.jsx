import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ClerkProvider } from '@clerk/clerk-react';
import App from '../App.jsx';

// Mock Clerk components
vi.mock('@clerk/clerk-react', async () => {
  const actual = await vi.importActual('@clerk/clerk-react');
  return {
    ...actual,
    SignedIn: vi.fn(({ children }) => <div data-testid="signed-in">{children}</div>),
    SignedOut: vi.fn(({ children }) => <div data-testid="signed-out">{children}</div>),
    SignInButton: vi.fn(({ children, mode }) => (
      <div data-testid="sign-in-button" data-mode={mode}>{children}</div>
    )),
    SignOutButton: vi.fn(() => <button data-testid="sign-out-button">Sign Out</button>),
    UserButton: vi.fn(() => <div data-testid="user-button">User Button</div>),
    ClerkProvider: vi.fn(({ children }) => <div>{children}</div>),
  };
});

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render the welcome heading', () => {
    // Act
    render(<App />);

    // Assert
    const heading = screen.getByRole('heading', { name: /welcome to the app/i });
    expect(heading).toBeInTheDocument();
  });

  it('should render SignedOut component with SignInButton', () => {
    // Act
    render(<App />);

    // Assert
    const signedOut = screen.getByTestId('signed-out');
    expect(signedOut).toBeInTheDocument();
    
    const signInButton = screen.getByTestId('sign-in-button');
    expect(signInButton).toBeInTheDocument();
  });

  it('should render SignInButton with modal mode', () => {
    // Act
    render(<App />);

    // Assert
    const signInButton = screen.getByTestId('sign-in-button');
    expect(signInButton).toHaveAttribute('data-mode', 'modal');
  });

  it('should render Login button text inside SignInButton', () => {
    // Act
    render(<App />);

    // Assert
    const loginButton = screen.getByRole('button', { name: /login/i });
    expect(loginButton).toBeInTheDocument();
  });

  it('should render SignedIn component with SignOutButton', () => {
    // Act
    render(<App />);

    // Assert
    const signedIn = screen.getByTestId('signed-in');
    expect(signedIn).toBeInTheDocument();
    
    const signOutButton = screen.getByTestId('sign-out-button');
    expect(signOutButton).toBeInTheDocument();
  });

  it('should render UserButton component', () => {
    // Act
    render(<App />);

    // Assert
    const userButton = screen.getByTestId('user-button');
    expect(userButton).toBeInTheDocument();
  });

  it('should render all authentication components simultaneously', () => {
    // Act
    render(<App />);

    // Assert
    expect(screen.getByTestId('signed-out')).toBeInTheDocument();
    expect(screen.getByTestId('signed-in')).toBeInTheDocument();
    expect(screen.getByTestId('user-button')).toBeInTheDocument();
  });

  it('should have correct component hierarchy', () => {
    // Act
    const { container } = render(<App />);

    // Assert
    const heading = container.querySelector('h1');
    expect(heading).toBeInTheDocument();
    expect(heading?.textContent).toBe('Welcome To the App');
  });

  it('should render without crashing when imported', () => {
    // Act & Assert
    expect(() => render(<App />)).not.toThrow();
  });

  it('should use Clerk components correctly', async () => {
    // Arrange
    const { SignedIn, SignedOut, SignInButton, SignOutButton, UserButton } = await import('@clerk/clerk-react');

    // Act
    render(<App />);

    // Assert
    expect(SignedIn).toHaveBeenCalled();
    expect(SignedOut).toHaveBeenCalled();
    expect(SignInButton).toHaveBeenCalled();
    expect(SignOutButton).toHaveBeenCalled();
    expect(UserButton).toHaveBeenCalled();
  });

  it('should pass correct props to SignInButton', async () => {
    // Arrange
    const { SignInButton } = await import('@clerk/clerk-react');

    // Act
    render(<App />);

    // Assert
    expect(SignInButton).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'modal' }),
      expect.anything()
    );
  });

  it('should render children inside SignInButton', () => {
    // Act
    render(<App />);

    // Assert
    const signInButtonContainer = screen.getByTestId('sign-in-button');
    const loginButton = screen.getByRole('button', { name: /login/i });
    expect(signInButtonContainer).toContainElement(loginButton);
  });

  it('should handle login button interaction', async () => {
    // Arrange
    const user = userEvent.setup();
    render(<App />);

    // Act
    const loginButton = screen.getByRole('button', { name: /login/i });
    await user.click(loginButton);

    // Assert - button should be clickable
    expect(loginButton).toBeInTheDocument();
  });

  it('should maintain component structure with multiple renders', () => {
    // Act
    const { rerender } = render(<App />);
    rerender(<App />);

    // Assert
    expect(screen.getByRole('heading', { name: /welcome to the app/i })).toBeInTheDocument();
    expect(screen.getByTestId('signed-out')).toBeInTheDocument();
    expect(screen.getByTestId('signed-in')).toBeInTheDocument();
  });

  it('should have accessible heading', () => {
    // Act
    render(<App />);

    // Assert
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('Welcome To the App');
  });

  it('should render all components in correct order', () => {
    // Act
    const { container } = render(<App />);

    // Assert
    const elements = Array.from(container.querySelectorAll('*'));
    const h1Index = elements.findIndex(el => el.tagName === 'H1');
    const signedOutIndex = elements.findIndex(el => el.getAttribute('data-testid') === 'signed-out');
    const signedInIndex = elements.findIndex(el => el.getAttribute('data-testid') === 'signed-in');
    
    expect(h1Index).toBeLessThan(signedOutIndex);
    expect(signedOutIndex).toBeLessThan(signedInIndex);
  });

  it('should not contain legacy Vite/React boilerplate', () => {
    // Act
    const { container } = render(<App />);

    // Assert
    expect(container.textContent).not.toMatch(/vite \+ react/i);
    expect(container.textContent).not.toMatch(/count is/i);
    expect(container.textContent).not.toMatch(/edit.*and save to test hmr/i);
  });

  it('should render with empty fragment wrapper', () => {
    // Act
    const { container } = render(<App />);

    // Assert - should have a div or fragment as root
    expect(container.firstChild).toBeTruthy();
  });

  it('should handle rapid re-renders gracefully', async () => {
    // Act
    const { rerender } = render(<App />);
    
    for (let i = 0; i < 10; i++) {
      rerender(<App />);
    }

    // Assert
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome to the app/i })).toBeInTheDocument();
    });
  });

  it('should maintain consistent DOM structure', () => {
    // Act
    const { container, rerender } = render(<App />);
    const initialHTML = container.innerHTML;
    
    rerender(<App />);
    const afterRerenderHTML = container.innerHTML;

    // Assert
    expect(afterRerenderHTML).toBe(initialHTML);
  });
});

describe('App Component - Integration with Clerk', () => {
  it('should work within ClerkProvider context', () => {
    // Act & Assert
    expect(() => {
      render(
        <ClerkProvider publishableKey="test-key">
          <App />
        </ClerkProvider>
      );
    }).not.toThrow();
  });

  it('should handle missing ClerkProvider gracefully in tests', () => {
    // Act & Assert - component should render even without actual Clerk context in tests
    expect(() => render(<App />)).not.toThrow();
  });
});

describe('App Component - Accessibility', () => {
  it('should have proper semantic HTML structure', () => {
    // Act
    const { container } = render(<App />);

    // Assert
    const heading = container.querySelector('h1');
    expect(heading).toBeInTheDocument();
  });

  it('should have clickable login button', async () => {
    // Arrange
    const user = userEvent.setup();
    render(<App />);

    // Act
    const loginButton = screen.getByRole('button', { name: /login/i });

    // Assert
    expect(loginButton).toBeEnabled();
    await user.click(loginButton);
  });

  it('should render sign out button for authenticated users', () => {
    // Act
    render(<App />);

    // Assert
    const signOutButton = screen.getByTestId('sign-out-button');
    expect(signOutButton).toHaveTextContent(/sign out/i);
  });
});