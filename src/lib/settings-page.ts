export type SettingsPageIcon = 'user' | 'shield' | 'link' | 'app-window' | 'monitor-smartphone' | 'code' | 'bug' | 'settings';

export type SettingsPageGroup = 'root' | 'profile' | 'account' | 'tools';

export interface SettingsPageMeta {
  href: string;
  group: SettingsPageGroup;
  titleKey: string;
  descriptionKey?: string;
  icon: SettingsPageIcon;
  iconBackgroundColor: string;
}

export interface SettingsPageInfo extends Omit<SettingsPageMeta, 'titleKey' | 'descriptionKey'> {
  title: string;
  description?: string;
}
