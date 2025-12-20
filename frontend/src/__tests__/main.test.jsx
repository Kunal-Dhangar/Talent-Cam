import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Mock dependencies
vi.mock('react-dom/client', () => ({
  createRoot: vi.fn(() => ({
    render: vi.fn(),
  })),
}));

vi.mock('@clerk/clerk-react', () => ({
  ClerkProvider: vi.fn(({ children }) => children),
}));

vi.mock('../App.jsx', () => ({
  default: vi.fn(() => null),
}));

// Mock import.meta.env
const mockEnv = {
  VITE_CLERK_PUBLISHABLE_KEY: 'pk_test_mock_key_12345',
};

vi.stubGlobal('import', {
  meta: {
    env: mockEnv,
  },
});

describe('main.jsx - Application Bootstrap', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.clearAllMocks();
    
    // Reset the DOM
    document.body.innerHTML = '<div id="root"></div>';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('should call createRoot with the root element', async () => {
    // Arrange
    const rootElement = document.getElementById('root');

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(createRoot).toHaveBeenCalledWith(rootElement);
  });

  it('should wrap App in ClerkProvider', async () => {
    // Arrange
    const { ClerkProvider } = await import('@clerk/clerk-react');

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(ClerkProvider).toHaveBeenCalled();
  });

  it('should pass publishableKey to ClerkProvider', async () => {
    // Arrange
    const { ClerkProvider } = await import('@clerk/clerk-react');

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(ClerkProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        publishableKey: 'pk_test_mock_key_12345',
      }),
      expect.anything()
    );
  });

  it('should wrap App in StrictMode', async () => {
    // Arrange
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(mockRoot.render).toHaveBeenCalled();
    const renderCall = mockRoot.render.mock.calls[0][0];
    expect(renderCall.type).toBe(StrictMode);
  });

  it('should render App component', async () => {
    // Arrange
    const App = (await import('../App.jsx')).default;
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(App).toHaveBeenCalled();
  });

  it('should call render on the root', async () => {
    // Arrange
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(mockRoot.render).toHaveBeenCalledTimes(1);
  });
});

describe('main.jsx - Environment Variable Validation', () => {
  let consoleErrorSpy;
  let originalEnv;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    originalEnv = { ...import.meta.env };
    document.body.innerHTML = '<div id="root"></div>';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('should throw error when VITE_CLERK_PUBLISHABLE_KEY is missing', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: undefined,
        },
      },
    });

    // Act & Assert
    await expect(async () => {
      // Clear module cache to re-execute the module
      await import('../main.jsx?t=' + Date.now());
    }).rejects.toThrow('Missing Clerk  Publishable Key');
  });

  it('should throw error when VITE_CLERK_PUBLISHABLE_KEY is empty string', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: '',
        },
      },
    });

    // Act & Assert
    await expect(async () => {
      await import('../main.jsx?t=' + Date.now());
    }).rejects.toThrow('Missing Clerk  Publishable Key');
  });

  it('should throw error when VITE_CLERK_PUBLISHABLE_KEY is null', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: null,
        },
      },
    });

    // Act & Assert
    await expect(async () => {
      await import('../main.jsx?t=' + Date.now());
    }).rejects.toThrow('Missing Clerk  Publishable Key');
  });

  it('should accept valid publishable key', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: 'pk_test_valid_key',
        },
      },
    });

    // Act & Assert
    await expect(async () => {
      await import('../main.jsx?t=' + Date.now());
    }).resolves.not.toThrow();
  });

  it('should handle publishable key with special characters', async () => {
    // Arrange
    const specialKey = 'pk_test_key-with_special.chars123';
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: specialKey,
        },
      },
    });

    const { ClerkProvider } = await import('@clerk/clerk-react');
    vi.clearAllMocks();

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(ClerkProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        publishableKey: specialKey,
      }),
      expect.anything()
    );
  });

  it('should handle production publishable keys', async () => {
    // Arrange
    const prodKey = 'pk_live_production_key_12345';
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: prodKey,
        },
      },
    });

    const { ClerkProvider } = await import('@clerk/clerk-react');
    vi.clearAllMocks();

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(ClerkProvider).toHaveBeenCalledWith(
      expect.objectContaining({
        publishableKey: prodKey,
      }),
      expect.anything()
    );
  });
});

describe('main.jsx - DOM Element Validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should find root element by id', async () => {
    // Arrange
    document.body.innerHTML = '<div id="root"></div>';
    const rootElement = document.getElementById('root');

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(createRoot).toHaveBeenCalledWith(rootElement);
  });

  it('should handle when root element exists', async () => {
    // Arrange
    document.body.innerHTML = '<div id="root"></div>';

    // Act & Assert
    await expect(async () => {
      await import('../main.jsx?t=' + Date.now());
    }).resolves.not.toThrow();
  });

  it('should call createRoot only once', async () => {
    // Arrange
    document.body.innerHTML = '<div id="root"></div>';
    vi.clearAllMocks();

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(createRoot).toHaveBeenCalledTimes(1);
  });
});

describe('main.jsx - Component Hierarchy', () => {
  let mockRoot;

  beforeEach(() => {
    mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);
    document.body.innerHTML = '<div id="root"></div>';
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should nest components in correct order: StrictMode > ClerkProvider > App', async () => {
    // Arrange & Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    const renderCall = mockRoot.render.mock.calls[0][0];
    expect(renderCall.type).toBe(StrictMode);
    
    // Check that ClerkProvider is inside StrictMode
    const strictModeChildren = renderCall.props.children;
    expect(strictModeChildren.type.name).toBe('ClerkProvider');
  });

  it('should pass children to ClerkProvider', async () => {
    // Arrange
    const { ClerkProvider } = await import('@clerk/clerk-react');

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    const clerkProviderCall = ClerkProvider.mock.calls[0][0];
    expect(clerkProviderCall.children).toBeDefined();
  });

  it('should maintain strict mode for development benefits', async () => {
    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    const renderCall = mockRoot.render.mock.calls[0][0];
    expect(renderCall.type).toBe(StrictMode);
  });
});

describe('main.jsx - Error Handling', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should provide clear error message for missing key', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: '',
        },
      },
    });

    // Act & Assert
    try {
      await import('../main.jsx?t=' + Date.now());
    } catch (error) {
      expect(error.message).toBe('Missing Clerk  Publishable Key');
    }
  });

  it('should throw error before attempting to render', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: null,
        },
      },
    });
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act & Assert
    try {
      await import('../main.jsx?t=' + Date.now());
    } catch (error) {
      expect(mockRoot.render).not.toHaveBeenCalled();
    }
  });

  it('should validate environment variable early in bootstrap', async () => {
    // Arrange
    vi.stubGlobal('import', {
      meta: {
        env: {},
      },
    });

    // Act
    let errorThrown = false;
    try {
      await import('../main.jsx?t=' + Date.now());
    } catch (error) {
      errorThrown = true;
      expect(error.message).toContain('Missing Clerk');
    }

    // Assert
    expect(errorThrown).toBe(true);
  });
});

describe('main.jsx - Integration', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="root"></div>';
    vi.stubGlobal('import', {
      meta: {
        env: {
          VITE_CLERK_PUBLISHABLE_KEY: 'pk_test_integration',
        },
      },
    });
    vi.clearAllMocks();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should complete full bootstrap sequence successfully', async () => {
    // Arrange
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(createRoot).toHaveBeenCalled();
    expect(mockRoot.render).toHaveBeenCalled();
  });

  it('should initialize all required providers', async () => {
    // Arrange
    const { ClerkProvider } = await import('@clerk/clerk-react');
    const mockRoot = {
      render: vi.fn(),
    };
    createRoot.mockReturnValue(mockRoot);

    // Act
    await import('../main.jsx?t=' + Date.now());

    // Assert
    expect(ClerkProvider).toHaveBeenCalled();
    expect(mockRoot.render).toHaveBeenCalled();
  });

  it('should handle normal application startup', async () => {
    // Act & Assert
    await expect(async () => {
      await import('../main.jsx?t=' + Date.now());
    }).resolves.not.toThrow();
  });
});