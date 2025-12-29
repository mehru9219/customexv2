/**
 * Structured logging utility for BoxTote
 * Provides consistent log formatting for debugging and monitoring
 */

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogContext {
  [key: string]: unknown;
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  context?: LogContext;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

// Check if we're in development mode
const isDevelopment = process.env.NODE_ENV === "development";

// Log level hierarchy for filtering
const levelPriority: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

// Minimum log level (configurable via env)
const minLevel: LogLevel =
  (process.env.LOG_LEVEL as LogLevel) || (isDevelopment ? "debug" : "info");

function shouldLog(level: LogLevel): boolean {
  return levelPriority[level] >= levelPriority[minLevel];
}

function formatLogEntry(entry: LogEntry): string {
  if (isDevelopment) {
    // Pretty print for development
    const levelColors: Record<LogLevel, string> = {
      debug: "\x1b[36m", // cyan
      info: "\x1b[32m", // green
      warn: "\x1b[33m", // yellow
      error: "\x1b[31m", // red
    };
    const reset = "\x1b[0m";
    const color = levelColors[entry.level];

    let output = `${color}[${entry.level.toUpperCase()}]${reset} ${entry.message}`;

    if (entry.context && Object.keys(entry.context).length > 0) {
      output += `\n  Context: ${JSON.stringify(entry.context, null, 2)}`;
    }

    if (entry.error) {
      output += `\n  Error: ${entry.error.name}: ${entry.error.message}`;
      if (entry.error.stack) {
        output += `\n  Stack: ${entry.error.stack}`;
      }
    }

    return output;
  }

  // JSON format for production (easier to parse in log aggregators)
  return JSON.stringify(entry);
}

function createLogEntry(
  level: LogLevel,
  message: string,
  context?: LogContext,
  error?: Error
): LogEntry {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
  };

  if (context && Object.keys(context).length > 0) {
    entry.context = context;
  }

  if (error) {
    entry.error = {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return entry;
}

function log(
  level: LogLevel,
  message: string,
  context?: LogContext,
  error?: Error
): void {
  if (!shouldLog(level)) return;

  const entry = createLogEntry(level, message, context, error);
  const formatted = formatLogEntry(entry);

  switch (level) {
    case "debug":
      console.debug(formatted);
      break;
    case "info":
      console.info(formatted);
      break;
    case "warn":
      console.warn(formatted);
      break;
    case "error":
      console.error(formatted);
      break;
  }
}

// ============================================
// Public API
// ============================================

export const logger = {
  debug: (message: string, context?: LogContext) =>
    log("debug", message, context),

  info: (message: string, context?: LogContext) =>
    log("info", message, context),

  warn: (message: string, context?: LogContext, error?: Error) =>
    log("warn", message, context, error),

  error: (message: string, error?: Error, context?: LogContext) =>
    log("error", message, context, error),
};

// ============================================
// Domain-Specific Loggers
// ============================================

export const authLogger = {
  signIn: (userId: string, method: string = "email") =>
    logger.info("User signed in", { userId, method, event: "auth.sign_in" }),

  signOut: (userId: string) =>
    logger.info("User signed out", { userId, event: "auth.sign_out" }),

  signInFailed: (email: string, reason: string) =>
    logger.warn("Sign in failed", {
      email,
      reason,
      event: "auth.sign_in_failed",
    }),

  adminAccess: (userId: string, route: string) =>
    logger.info("Admin accessed route", {
      userId,
      route,
      event: "auth.admin_access",
    }),

  unauthorized: (userId: string | null, route: string) =>
    logger.warn("Unauthorized access attempt", {
      userId,
      route,
      event: "auth.unauthorized",
    }),
};

export const orderLogger = {
  created: (orderId: string, userId: string, total: number) =>
    logger.info("Order created", {
      orderId,
      userId,
      total,
      event: "order.created",
    }),

  statusChanged: (
    orderId: string,
    fromStatus: string,
    toStatus: string,
    adminId?: string
  ) =>
    logger.info("Order status changed", {
      orderId,
      fromStatus,
      toStatus,
      adminId,
      event: "order.status_changed",
    }),

  cancelled: (orderId: string, reason?: string, adminId?: string) =>
    logger.info("Order cancelled", {
      orderId,
      reason,
      adminId,
      event: "order.cancelled",
    }),

  refundIssued: (orderId: string, refundId: string, amount: number) =>
    logger.info("Refund issued", {
      orderId,
      refundId,
      amount,
      event: "order.refund_issued",
    }),
};

export const paymentLogger = {
  checkoutInitiated: (userId: string, cartTotal: number) =>
    logger.info("Checkout initiated", {
      userId,
      cartTotal,
      event: "payment.checkout_initiated",
    }),

  checkoutCompleted: (
    userId: string,
    sessionId: string,
    paymentIntentId: string,
    amount: number
  ) =>
    logger.info("Checkout completed", {
      userId,
      sessionId,
      paymentIntentId,
      amount,
      event: "payment.checkout_completed",
    }),

  checkoutFailed: (userId: string, sessionId: string, error: string) =>
    logger.warn("Checkout failed", {
      userId,
      sessionId,
      error,
      event: "payment.checkout_failed",
    }),

  webhookReceived: (eventType: string, eventId: string) =>
    logger.debug("Stripe webhook received", {
      eventType,
      eventId,
      event: "payment.webhook_received",
    }),

  webhookProcessed: (eventType: string, eventId: string) =>
    logger.info("Stripe webhook processed", {
      eventType,
      eventId,
      event: "payment.webhook_processed",
    }),

  webhookFailed: (eventType: string, eventId: string, error: Error) =>
    logger.error(
      "Stripe webhook processing failed",
      error,
      { eventType, eventId, event: "payment.webhook_failed" }
    ),
};

export const emailLogger = {
  sent: (templateName: string, to: string, orderId?: string) =>
    logger.info("Email sent", {
      templateName,
      to,
      orderId,
      event: "email.sent",
    }),

  failed: (templateName: string, to: string, error: Error, orderId?: string) =>
    logger.error("Email failed to send", error, {
      templateName,
      to,
      orderId,
      event: "email.failed",
    }),
};

export default logger;
