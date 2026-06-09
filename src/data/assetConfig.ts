/**
 * @grudge/game-core — Asset URL Configuration
 *
 * Configurable CDN base for all binary assets and game data.
 * Defaults to assets.grudge-studio.com (R2 CDN).
 */

let _cdnBase = 'https://assets.grudge-studio.com';
let _objectStoreBase = 'https://objectstore.grudge-studio.com';

/** Override the CDN base URL (call at app startup if needed) */
export function configureCdn(cdnBase: string, objectStoreBase?: string): void {
  _cdnBase = cdnBase.replace(/\/$/, '');
  if (objectStoreBase) _objectStoreBase = objectStoreBase.replace(/\/$/, '');
}

/** Get current CDN base URL */
export function getCdnBase(): string { return _cdnBase; }

/** Get current ObjectStore base URL */
export function getObjectStoreBase(): string { return _objectStoreBase; }

/** Build asset URL from a path */
export function assetUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${_cdnBase}${clean}`;
}

/** Build ObjectStore API URL */
export function apiUrl(endpoint: string): string {
  const clean = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${_objectStoreBase}/api/v1${clean}`;
}

/** Resolve a model URL — absolute URLs pass through, relative get CDN base prepended */
export function resolveModelUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return assetUrl(path);
}
