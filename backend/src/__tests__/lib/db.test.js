import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import mongoose from 'mongoose';
import { connectDB } from '../../lib/db.js';
import { ENV } from '../../lib/env.js';

// Mock mongoose
vi.mock('mongoose', () => ({
  default: {
    connect: vi.fn(),
  },
}));

// Mock ENV
vi.mock('../../lib/env.js', () => ({
  ENV: {
    DB_URL: 'mongodb://localhost:27017/test',
  },
}));

describe('connectDB', () => {
  let consoleLogSpy;
  let consoleErrorSpy;
  let processExitSpy;

  beforeEach(() => {
    // Setup spies
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    processExitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {});
    
    // Clear all mocks
    vi.clearAllMocks();
  });

  afterEach(() => {
    // Restore all mocks
    vi.restoreAllMocks();
  });

  it('should successfully connect to MongoDB and log connection message', async () => {
    // Arrange
    const mockConnection = {
      connection: {
        host: 'localhost:27017',
      },
    };
    mongoose.connect.mockResolvedValue(mockConnection);

    // Act
    await connectDB();

    // Assert
    expect(mongoose.connect).toHaveBeenCalledWith(ENV.DB_URL);
    expect(mongoose.connect).toHaveBeenCalledTimes(1);
    expect(consoleLogSpy).toHaveBeenCalledWith(
      'MongoDB connected: localhost:27017'
    );
    expect(processExitSpy).not.toHaveBeenCalled();
  });

  it('should handle connection errors and exit process with code 1', async () => {
    // Arrange
    const mockError = new Error('Connection failed');
    mongoose.connect.mockRejectedValue(mockError);

    // Act
    await connectDB();

    // Assert
    expect(mongoose.connect).toHaveBeenCalledWith(ENV.DB_URL);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error connecting to MongoDB: ',
      mockError
    );
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });

  it('should handle network timeout errors', async () => {
    // Arrange
    const timeoutError = new Error('connection timed out');
    mongoose.connect.mockRejectedValue(timeoutError);

    // Act
    await connectDB();

    // Assert
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error connecting to MongoDB: ',
      timeoutError
    );
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });

  it('should handle authentication errors', async () => {
    // Arrange
    const authError = new Error('Authentication failed');
    mongoose.connect.mockRejectedValue(authError);

    // Act
    await connectDB();

    // Assert
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error connecting to MongoDB: ',
      authError
    );
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });

  it('should handle invalid connection string errors', async () => {
    // Arrange
    const invalidUrlError = new Error('Invalid connection string');
    mongoose.connect.mockRejectedValue(invalidUrlError);

    // Act
    await connectDB();

    // Assert
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Error connecting to MongoDB: ',
      invalidUrlError
    );
    expect(processExitSpy).toHaveBeenCalledWith(1);
  });

  it('should connect with different host names', async () => {
    // Arrange
    const mockConnection = {
      connection: {
        host: 'cluster0.mongodb.net',
      },
    };
    mongoose.connect.mockResolvedValue(mockConnection);

    // Act
    await connectDB();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      'MongoDB connected: cluster0.mongodb.net'
    );
  });

  it('should handle null connection object gracefully', async () => {
    // Arrange
    mongoose.connect.mockResolvedValue(null);

    // Act & Assert
    await expect(connectDB()).rejects.toThrow();
  });

  it('should use the correct DB_URL from environment', async () => {
    // Arrange
    const mockConnection = {
      connection: {
        host: 'test-host',
      },
    };
    mongoose.connect.mockResolvedValue(mockConnection);

    // Act
    await connectDB();

    // Assert
    expect(mongoose.connect).toHaveBeenCalledWith('mongodb://localhost:27017/test');
  });
});