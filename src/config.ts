const MIN_JWT_SECRET_LENGTH = 32;

/**
 * Returns the JWT signing secret. There is deliberately no fallback value:
 * a missing or short secret is a configuration error.
 */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be set and at least ${MIN_JWT_SECRET_LENGTH} characters long`,
    );
  }
  return secret;
}

/** Throws at startup when required configuration is invalid. */
export function assertConfig(): void {
  getJwtSecret();
}

/** Parses CORS_ORIGIN (comma-separated) into an allow-list. Empty means deny all cross-origin. */
export function getAllowedOrigins(): string[] {
  return (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0 && o !== '*');
}
