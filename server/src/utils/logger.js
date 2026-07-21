// Minimal console-based logger. Centralized here so the log FORMAT
// can be upgraded later (e.g. to Winston/Pino) without touching every file.

const timestamp = () => new Date().toISOString();

export const logger = {
  info: (msg, meta = '') => console.log(`[INFO]  ${timestamp()} - ${msg}`, meta),
  warn: (msg, meta = '') => console.warn(`[WARN]  ${timestamp()} - ${msg}`, meta),
  error: (msg, meta = '') => console.error(`[ERROR] ${timestamp()} - ${msg}`, meta),
};
