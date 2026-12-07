import React from 'react';
import {
  LayoutDashboard,
  Building2,
  Factory,
  Plus,
  CreditCard,
  Sparkles,
  History,
  SlidersHorizontal,
  Network,
  Users,
  ShieldCheck,
  Workflow,
  LayoutTemplate,
  Hash,
  Handshake,
  FolderKanban,
  ChartColumn,
  Inbox,
  ClipboardCheck,
  Send,
  Archive,
  ListTodo,
  Files,
  BadgeCheck,
  House,
  FileCheck,
  MessageSquare,
} from 'lucide-react';
import {
  SUPER_ADMIN,
  ORG_ADMIN,
  DEPT_MANAGER,
  ENGINEER,
  REVIEWER,
  CLIENT_VIEWER,
  Role,
} from './role';

export interface MenuItem {
  key: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  badge?: string | number;
  roles?: Role[];
  children?: MenuItem[];
}

export interface MenuSection {
  title: string;
  roles?: Role[];
  items: MenuItem[];
}

const ICON_SIZE = 18;

const ICON_MAP: Record<
  string,
  React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>
> = {
  layoutdashboard: LayoutDashboard,
  building2: Building2,
  factory: Factory,
  plus: Plus,
  creditcard: CreditCard,
  sparkles: Sparkles,
  history: History,
  slidershorizontal: SlidersHorizontal,
  network: Network,
  users: Users,
  shieldcheck: ShieldCheck,
  workflow: Workflow,
  layouttemplate: LayoutTemplate,
  hash: Hash,
  handshake: Handshake,
  folderkanban: FolderKanban,
  chartcolumn: ChartColumn,
  inbox: Inbox,
  clipboardcheck: ClipboardCheck,
  send: Send,
  archive: Archive,
  listtodo: ListTodo,
  files: Files,
  badgecheck: BadgeCheck,
  house: House,
  filecheck: FileCheck,
  messagesquare: MessageSquare,
};

export const resolveMenuIcon = (
  iconName?: string,
  size: number = ICON_SIZE
): React.ReactNode => {
  if (!iconName) {
    return React.createElement(LayoutDashboard, { size, strokeWidth: 1.8 });
  }
  const normalized = iconName.toLowerCase().replace(/[^a-z0-9]/g, '');
  const IconComponent = ICON_MAP[normalized] || LayoutDashboard;
  return React.createElement(IconComponent, { size, strokeWidth: 1.8 });
};

const icon = (
  Component: React.ComponentType<{ size?: number; strokeWidth?: number }>
): React.ReactNode =>
  React.createElement(Component, { size: ICON_SIZE, strokeWidth: 1.8 });

// ============================================================================
// 1. SUPER ADMIN (Platform Owner - All Modules)
// ============================================================================
export const superAdminMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/super-admin/dashboard',
        label: 'Dashboard',
        icon: icon(LayoutDashboard),
      },
      {
        key: '/dashboard',
        label: 'Dept dashboard',
        icon: icon(LayoutDashboard),
      },
      {
        key: '/my-work',
        label: 'My work',
        icon: icon(ListTodo),
      },
    ],
  },
  {
    title: 'Tenants',
    items: [
      {
        key: '/super-admin/organisations',
        label: 'Organisations',
        icon: icon(Building2),
      },
      {
        key: '/super-admin/companies',
        label: 'Companies',
        icon: icon(Factory),
      },
    ],
  },
  {
    title: 'Organisation',
    items: [
      {
        key: '/org-admin/dashboard',
        label: 'Org dashboard',
        icon: icon(LayoutDashboard),
      },
      {
        key: '/org-admin/departments',
        label: 'Departments',
        icon: icon(Network),
      },
      {
        key: '/org-admin/users',
        label: 'Users',
        icon: icon(Users),
      },
      {
        key: '/org-admin/roles',
        label: 'Roles & permissions',
        icon: icon(ShieldCheck),
      },
    ],
  },
  {
    title: 'Configuration',
    items: [
      {
        key: '/org-admin/workflows',
        label: 'Handoff workflows',
        icon: icon(Workflow),
      },
      {
        key: '/org-admin/templates',
        label: 'AI templates',
        icon: icon(LayoutTemplate),
      },
      {
        key: '/org-admin/numbering',
        label: 'Document numbering',
        icon: icon(Hash),
      },
      {
        key: '/org-admin/clients',
        label: 'Clients',
        icon: icon(Handshake),
      },
    ],
  },
  {
    title: 'Work',
    items: [
      {
        key: '/projects',
        label: 'Projects',
        icon: icon(FolderKanban),
      },
      {
        key: '/handoffs',
        label: 'Handoff inbox',
        icon: icon(Inbox),
      },
      {
        key: '/my-files',
        label: 'My files',
        icon: icon(Files),
      },
      {
        key: '/team',
        label: 'My team',
        icon: icon(Users),
      },
    ],
  },
  {
    title: 'Documents & Review',
    items: [
      {
        key: '/ai-studio',
        label: 'AI Doc Studio',
        icon: icon(Sparkles),
      },
      {
        key: '/transmittals',
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: '/vault',
        label: 'Technical vault',
        icon: icon(Archive),
      },
      {
        key: '/reviews',
        label: 'Review queue',
        icon: icon(ClipboardCheck),
      },
      {
        key: '/reviews/approved',
        label: 'Approved documents',
        icon: icon(BadgeCheck),
      },
    ],
  },
  {
    title: 'Client Portal',
    items: [
      {
        key: '/portal',
        label: 'Portal home',
        icon: icon(House),
      },
      {
        key: '/portal/review',
        label: 'Documents for review',
        icon: icon(FileCheck),
      },
      {
        key: '/portal/approved',
        label: 'Portal approved',
        icon: icon(BadgeCheck),
      },
      {
        key: '/portal/transmittals',
        label: 'Transmittal history',
        icon: icon(Send),
      },
      {
        key: '/portal/messages',
        label: 'Comments & messages',
        icon: icon(MessageSquare),
      },
    ],
  },
  {
    title: 'Governance & Reports',
    items: [
      {
        key: '/audit',
        label: 'Audit log',
        icon: icon(History),
      },
      {
        key: '/org-admin/reports',
        label: 'Org reports',
        icon: icon(ChartColumn),
      },
      {
        key: '/reports',
        label: 'Department reports',
        icon: icon(ChartColumn),
      },
    ],
  },
  {
    title: 'Platform',
    items: [
      {
        key: '/super-admin/plans',
        label: 'Plans & billing',
        icon: icon(CreditCard),
      },
      {
        key: '/super-admin/audit',
        label: 'Platform audit',
        icon: icon(History),
      },
      {
        key: '/org-admin/settings',
        label: 'Org settings',
        icon: icon(SlidersHorizontal),
      },
      {
        key: '/super-admin/settings',
        label: 'Settings',
        icon: icon(SlidersHorizontal),
      },
    ],
  },
];

// ============================================================================
// 2. ORG ADMIN (Organisation Owner)
// ============================================================================
export const orgAdminMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/org-admin/dashboard',
        label: 'Dashboard',
        icon: icon(LayoutDashboard),
      },
    ],
  },
  {
    title: 'Organisation',
    items: [
      {
        key: '/org-admin/companies',
        label: 'Companies',
        icon: icon(Factory),
      },
      {
        key: '/org-admin/departments',
        label: 'Departments',
        icon: icon(Network),
      },
      {
        key: '/org-admin/users',
        label: 'Users',
        icon: icon(Users),
      },
      {
        key: '/org-admin/roles',
        label: 'Roles & permissions',
        icon: icon(ShieldCheck),
      },
    ],
  },
  {
    title: 'Configuration',
    items: [
      {
        key: '/org-admin/workflows',
        label: 'Handoff workflows',
        icon: icon(Workflow),
      },
      {
        key: '/org-admin/templates',
        label: 'AI templates',
        icon: icon(LayoutTemplate),
      },
      {
        key: '/org-admin/numbering',
        label: 'Document numbering',
        icon: icon(Hash),
      },
      {
        key: '/org-admin/clients',
        label: 'Clients',
        icon: icon(Handshake),
      },
    ],
  },
  {
    title: 'Work',
    items: [
      {
        key: '/projects',
        label: 'All projects',
        icon: icon(FolderKanban),
      },
    ],
  },
  {
    title: 'Governance',
    items: [
      {
        key: '/audit',
        label: 'Audit log',
        icon: icon(History),
      },
      {
        key: '/org-admin/reports',
        label: 'Reports',
        icon: icon(ChartColumn),
      },
      {
        key: '/org-admin/settings',
        label: 'Settings',
        icon: icon(SlidersHorizontal),
      },
    ],
  },
];

// ============================================================================
// 3. DEPT MANAGER
// ============================================================================
export const deptManagerMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/dashboard',
        label: 'Dashboard',
        icon: icon(LayoutDashboard),
      },
    ],
  },
  {
    title: 'Work',
    items: [
      {
        key: '/projects',
        label: 'Projects',
        icon: icon(FolderKanban),
      },
      {
        key: '/handoffs',
        label: 'Handoff inbox',
        icon: icon(Inbox),
      },
      {
        key: '/reviews',
        label: 'Review queue',
        icon: icon(ClipboardCheck),
      },
    ],
  },
  {
    title: 'Documents',
    items: [
      {
        key: '/ai-studio',
        label: 'AI Doc Studio',
        icon: icon(Sparkles),
      },
      {
        key: '/transmittals',
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: '/vault',
        label: 'Technical vault',
        icon: icon(Archive),
      },
    ],
  },
  {
    title: 'Department',
    items: [
      {
        key: '/team',
        label: 'My team',
        icon: icon(Users),
      },
      {
        key: '/audit',
        label: 'Activity log',
        icon: icon(History),
      },
      {
        key: '/reports',
        label: 'Department reports',
        icon: icon(ChartColumn),
      },
    ],
  },
];

// ============================================================================
// 4. ENGINEER (Department User)
// ============================================================================
export const engineerMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/my-work',
        label: 'My work',
        icon: icon(ListTodo),
      },
    ],
  },
  {
    title: 'Work',
    items: [
      {
        key: '/projects',
        label: 'My projects',
        icon: icon(FolderKanban),
      },
      {
        key: '/my-files',
        label: 'My files',
        icon: icon(Files),
      },
    ],
  },
  {
    title: 'Documents',
    items: [
      {
        key: '/ai-studio',
        label: 'AI Doc Studio',
        icon: icon(Sparkles),
      },
      {
        key: '/vault',
        label: 'Technical vault',
        icon: icon(Archive),
      },
    ],
  },
  {
    title: 'Activity',
    items: [
      {
        key: '/audit?me=1',
        label: 'My activity',
        icon: icon(History),
      },
    ],
  },
];

// ============================================================================
// 5. REVIEWER (Quality & Document Control)
// ============================================================================
export const reviewerMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/dashboard',
        label: 'Dashboard',
        icon: icon(LayoutDashboard),
      },
    ],
  },
  {
    title: 'Review',
    items: [
      {
        key: '/reviews',
        label: 'Review queue',
        icon: icon(ClipboardCheck),
      },
      {
        key: '/reviews/approved',
        label: 'Approved documents',
        icon: icon(BadgeCheck),
      },
    ],
  },
  {
    title: 'Documents',
    items: [
      {
        key: '/transmittals',
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: '/projects',
        label: 'Projects',
        icon: icon(FolderKanban),
      },
    ],
  },
  {
    title: 'Governance',
    items: [
      {
        key: '/audit',
        label: 'Audit log',
        icon: icon(History),
      },
    ],
  },
];

// ============================================================================
// 6. CLIENT VIEWER (External Client Portal)
// ============================================================================
export const clientViewerMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: '/portal',
        label: 'Home',
        icon: icon(House),
      },
    ],
  },
  {
    title: 'Documents',
    items: [
      {
        key: '/portal/review',
        label: 'Documents for review',
        icon: icon(FileCheck),
      },
      {
        key: '/portal/approved',
        label: 'Approved documents',
        icon: icon(BadgeCheck),
      },
      {
        key: '/portal/transmittals',
        label: 'Transmittal history',
        icon: icon(Send),
      },
    ],
  },
  {
    title: 'Account',
    items: [
      {
        key: '/portal/messages',
        label: 'Comments & messages',
        icon: icon(MessageSquare),
      },
    ],
  },
];

const ROLE_MENU_MAP: Record<string, MenuSection[]> = {
  [SUPER_ADMIN]: superAdminMenuSections,
  [ORG_ADMIN]: orgAdminMenuSections,
  [DEPT_MANAGER]: deptManagerMenuSections,
  [ENGINEER]: engineerMenuSections,
  [REVIEWER]: reviewerMenuSections,
  [CLIENT_VIEWER]: clientViewerMenuSections,
};

/**
 * Returns the relevant menu sections according to the active user role.
 */
export const getMenuSectionsForRole = (
  role: string = SUPER_ADMIN
): MenuSection[] => {
  if (!role) return superAdminMenuSections;
  const normalized = role.toUpperCase().replace(/[\s-]+/g, '_');
  return ROLE_MENU_MAP[normalized] || superAdminMenuSections;
};

export const menuSections: MenuSection[] = superAdminMenuSections;
export default menuSections;

/**
 * Finds the corresponding menu item and its parent section for a given path.
 */
export const findMenuItemByPath = (
  path?: string | null,
  customSections: MenuSection[] = superAdminMenuSections
): { item?: MenuItem; section?: MenuSection } => {
  if (!path) return {};
  const cleanPath = path.split('?')[0];
  for (const section of customSections) {
    const found = section.items.find((item) => {
      const itemPath = item.key.split('?')[0];
      return (
        item.key === path ||
        itemPath === cleanPath ||
        (cleanPath !== '/' && cleanPath.startsWith(`${itemPath}/`))
      );
    });
    if (found) {
      return { item: found, section };
    }
  }
  return {};
};
