const VALID_PUBLISHER_ID_REGEX = /^(?:ca-)?pub-(?!0{16}$)\d{16}$/;

/**
 * Validates that an AdSense / ad-network publisher ID is non-empty, matches
 * standard format, and is not the placeholder all-zero ID.
 */
export function isValidAdPublisherId(publisherId: string | null | undefined): boolean {
  if (typeof publisherId !== 'string') return false;
  return VALID_PUBLISHER_ID_REGEX.test(publisherId.trim());
}

export function isAdPlacementReady(config: {
  enabled: boolean;
  publisherId: string | null | undefined;
}): boolean {
  return Boolean(config.enabled) && isValidAdPublisherId(config.publisherId);
}
