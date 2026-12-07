import type { OrgSettingsValues } from '../types';

export const DEFAULT_ORG_SETTINGS: OrgSettingsValues = {
  orgName: 'Enggis Group',
  domain: 'enggis.intellidocs.app',
  timezone: 'Asia/Kolkata',
  enforceSso: true,
  idpUrl: 'https://sso.enggis.com/saml/metadata',
  retentionDays: 365,
  storageAlertPct: 85,
};
