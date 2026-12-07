export interface PlatformSettingsValues {
  platformName: string;
  supportEmail: string;
  defaultRegion: string;
  defaultTrialDays: number;
  enforceSsoForEnterprise: boolean;
  requireMfaForAdmins: boolean;
  sessionTimeoutMinutes: number;
  defaultStorageLimitGb: number;
  auditRetentionDays: number;
  autoArchiveInactiveDays: number;
  defaultAiModel: string;
  monthlyAiDraftQuota: number;
  enableAiDocStudioByDefault: boolean;
}
