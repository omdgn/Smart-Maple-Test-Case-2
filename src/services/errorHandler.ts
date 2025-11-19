/**
 * Error Handler Utilities
 * Centralized error handling for service layer
 */

// Minimal declaration to allow process.env usage without @types/node
declare const process: { env: { NODE_ENV?: string } };

export interface ServiceError {
  message: string;
  code: number;
  details?: unknown;
}

/**
 * Custom error class for service layer
 */
export class ApiError extends Error {
  public code: number;
  public details?: unknown;

  constructor(message: string, code: number = 500, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.details = details;
  }
}

/**
 * Parse error into user-friendly message
 */
export const parseErrorMessage = (error: unknown): string => {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "Beklenmeyen bir hata oluştu";
};

/**
 * Error messages for common scenarios
 */
export const ErrorMessages = {
  NETWORK_ERROR: "Bağlantı hatası. Lütfen internet bağlantınızı kontrol edin.",
  NOT_FOUND: "İstenen kaynak bulunamadı.",
  UNAUTHORIZED: "Bu işlem için yetkiniz bulunmuyor.",
  VALIDATION_ERROR: "Geçersiz veri. Lütfen girişlerinizi kontrol edin.",
  SERVER_ERROR: "Sunucu hatası. Lütfen daha sonra tekrar deneyin.",
  TIMEOUT: "İstek zaman aşımına uğradı. Lütfen tekrar deneyin.",
  UNKNOWN_ERROR: "Beklenmeyen bir hata oluştu.",
} as const;

/**
 * Get user-friendly error message based on error code
 */
export const getErrorMessageByCode = (code: number): string => {
  switch (code) {
    case 400:
      return ErrorMessages.VALIDATION_ERROR;
    case 401:
    case 403:
      return ErrorMessages.UNAUTHORIZED;
    case 404:
      return ErrorMessages.NOT_FOUND;
    case 408:
      return ErrorMessages.TIMEOUT;
    case 500:
    case 502:
    case 503:
      return ErrorMessages.SERVER_ERROR;
    default:
      return ErrorMessages.UNKNOWN_ERROR;
  }
};

/**
 * Log error to console (in development) or error tracking service (in production)
 */
export const logError = (error: unknown, context?: string): void => {
  if (process.env.NODE_ENV === "development") {
    console.error(`[Error${context ? ` - ${context}` : ""}]:`, error);
  } else {
    // In production, send to error tracking service (e.g., Sentry)
    // Sentry.captureException(error);
  }
};

/**
 * Create standardized error object
 */
export const createServiceError = (
  error: unknown,
  context?: string
): ServiceError => {
  logError(error, context);

  if (error instanceof ApiError) {
    return {
      message: error.message,
      code: error.code,
      details: error.details,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      code: 500,
      details: error,
    };
  }

  return {
    message: ErrorMessages.UNKNOWN_ERROR,
    code: 500,
    details: error,
  };
};
