import type { DomainConfig } from '../store/types/config';
import type { DomainType, RolesType } from '../store/types/user';

/**
 * Feature flag for the "Switch Domain" entry in the account menu. While it is off a user is
 * pinned to the active domain they signed in with, so the welcome banner shows the highest-level
 * domain they hold access to rather than that (arbitrary) sub-domain — see getBannerDomain.
 */
export const DOMAIN_SWITCHING_ENABLED = false;

export function getSwitchableDomains(
  role: RolesType,
  userDomains: Record<string, string[]>,
  adminDomains: Record<string, string[]>,
  currentDomain: DomainType
): string[] {
  const hasWildcard = Object.values(userDomains).flat().includes('*');
  const raw = (role === 'app_admin' || hasWildcard)
    ? Object.values(adminDomains).flat()
    : Object.values(userDomains).flat();

  return [...new Set(raw)].filter((d) => d !== currentDomain);
}

/**
 * Label for the "Welcome to …" banner.
 *   switching enabled  → the active sub-domain (its configured uri when known)
 *   switching disabled → the parent farm when the user holds farm-level access to it
 *                        (app_admin, or a "*" wildcard under that farm); otherwise the active sub-domain
 */
export function getBannerDomain(
  role: RolesType,
  userDomains: Record<string, string[]>,
  activeDomain: string,
  activeConfig: DomainConfig | undefined
): string {
  const activeLabel = activeConfig?.uri ?? activeDomain;
  if (DOMAIN_SWITCHING_ENABLED) return activeLabel;

  const parent = activeConfig?.parent;
  if (parent && (role === 'app_admin' || (userDomains[parent] ?? []).includes('*'))) return parent;

  // Domain config may not be loaded yet; a farm-level grant still names the farm.
  const wildcardFarm = Object.keys(userDomains).find((farm) => (userDomains[farm] ?? []).includes('*'));
  return wildcardFarm ?? activeLabel;
}
