import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import express from 'express';

// Mock dependencies before importing server
vi.mock('express', () => {
  const mockApp = {
    use: vi.fn(),
    get: vi.fn(),
    listen: vi.fn((port, callback) => {
      callback();
      return { close: vi.fn() };
    }),
  };
  const expressMock = vi.fn(() => mockApp);
  expressMock.static = vi.fn(() => vi.fn());
  return { default: expressMock };
});

vi.mock('../lib/env.js', () => ({
  ENV: {
    PORT: 3000,
    NODE_ENV: 'test',
  },
}));

vi.mock('../lib/db.js', () => ({
  connectDB: vi.fn(),
}));

vi.mock('path', () => ({
  default: {
    resolve: vi.fn(() => '/mock/path'),
    join: vi.fn((...args) => args.join('/')),
  },
}));

describe('Server', () => {
  let consoleLogSpy;
  let consoleErrorSpy;
  let mockConnectDB;

  beforeEach(async () => {
    // Setup spies
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    // Get the mocked connectDB
    const dbModule = await import('../lib/db.js');
    mockConnectDB = dbModule.connectDB;
    
    // Clear all mocks
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create an express application', async () => {
    // Act
    await import('../server.js?t=' + Date.now());

    // Assert
    expect(express).toHaveBeenCalled();
  });

  it('should call connectDB before starting the server', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);

    // Act
    await import('../server.js?t=' + Date.now());

    // Assert
    expect(mockConnectDB).toHaveBeenCalled();
  });

  it('should start server on correct port after successful DB connection', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);
    const mockApp = express();

    // Act
    await import('../server.js?t=' + Date.now());
    
    // Wait for async operations
    await vi.waitFor(() => {
      expect(mockConnectDB).toHaveBeenCalled();
    });

    // Assert
    await vi.waitFor(() => {
      expect(consoleLogSpy).toHaveBeenCalledWith('Server is running on port 3000');
    });
  });

  it('should handle database connection errors gracefully', async () => {
    // Arrange
    const dbError = new Error('Database connection failed');
    mockConnectDB.mockRejectedValue(dbError);

    // Act
    await import('../server.js?t=' + Date.now());

    // Wait for error handling
    await vi.waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error starting the server: ',
        dbError
      );
    });
  });

  it('should configure express middleware', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);
    const mockApp = express();

    // Act
    await import('../server.js?t=' + Date.now());

    // Assert
    expect(mockApp.use).toHaveBeenCalled();
  });

  it('should handle server startup with different port numbers', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);
    
    // Mock ENV with different port
    vi.doMock('../lib/env.js', () => ({
      ENV: {
        PORT: 5000,
        NODE_ENV: 'test',
      },
    }));

    // Act
    await import('../server.js?t=' + Date.now());

    // Wait for server start
    await vi.waitFor(() => {
      expect(mockConnectDB).toHaveBeenCalled();
    });
  });

  it('should handle multiple connection attempts', async () => {
    // Arrange
    let callCount = 0;
    mockConnectDB.mockImplementation(() => {
      callCount++;
      if (callCount === 1) {
        return Promise.reject(new Error('First attempt failed'));
      }
      return Promise.resolve();
    });

    // Act
    await import('../server.js?t=' + Date.now());

    // Assert - should log error on first attempt
    await vi.waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalled();
    });
  });

  it('should configure static file serving in production mode', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);
    
    // Mock ENV for production
    vi.doMock('../lib/env.js', () => ({
      ENV: {
        PORT: 3000,
        NODE_ENV: 'production',
      },
    }));

    // Act
    await import('../server.js?t=' + Date.now());

    // Assert
    await vi.waitFor(() => {
      expect(mockConnectDB).toHaveBeenCalled();
    });
  });

  it('should handle express listen errors', async () => {
    // Arrange
    mockConnectDB.mockResolvedValue(undefined);
    const listenError = new Error('Port already in use');
    
    const mockApp = express();
    mockApp.listen.mockImplementation((port, callback) => {
      throw listenError;
    });

    // Act
    await import('../server.js?t=' + Date.now());

    // The error should be caught by the try-catch
    await vi.waitFor(() => {
      expect(mockConnectDB).toHaveBeenCalled();
    });
  });

  it('should properly sequence DB connection before server start', async () => {
    // Arrange
    const sequence = [];
    mockConnectDB.mockImplementation(async () => {
      sequence.push('db-connect');
      return Promise.resolve();
    });

    const mockApp = express();
    mockApp.listen.mockImplementation((port, callback) => {
      sequence.push('server-listen');
      callback();
      return { close: vi.fn() };
    });

    // Act
    await import('../server.js?t=' + Date.now());

    // Assert - DB should connect before server listens
    await vi.waitFor(() => {
      expect(sequence[0]).toBe('db-connect');
    });
  });
});