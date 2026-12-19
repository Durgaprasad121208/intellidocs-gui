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
  ScanText,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import {
  SUPER_ADMIN,
  ORG_ADMIN,
  DEPT_MANAGER,
  ENGINEER,
  REVIEWER,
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
  scantext: ScanText,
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
// 1. SUPER ADMIN (Platform Owner - Full Platform Access)
// ============================================================================
export const superAdminMenuSections: MenuSection[] = [
  {
    title: 'Overview',
    items: [
      {
        key: ROUTES.SUPER_ADMIN.DASHBOARD,
        label: 'Dashboard',
        icon: icon(LayoutDashboard),
      },
      {
        key: ROUTES.ORG_ADMIN.DASHBOARD,
        label: 'Org dashboard',
        icon: icon(LayoutDashboard),
      },
      {
        key: ROUTES.DEPT_MANAGER.DASHBOARD,
        label: 'Dept dashboard',
        icon: icon(LayoutDashboard),
      },
    ],
  },
  {
    title: 'Platform',
    items: [
      {
        key: ROUTES.SUPER_ADMIN.COMPANIES,
        label: 'Companies',
        icon: icon(Factory),
      },
      {
        key: ROUTES.SUPER_ADMIN.PLANS,
        label: 'Plans & Billing',
        icon: icon(CreditCard),
      },
      {
        key: ROUTES.SUPER_ADMIN.AUDIT,
        label: 'Platform audit',
        icon: icon(History),
      },
      {
        key: ROUTES.SUPER_ADMIN.SETTINGS,
        label: 'Platform settings',
        icon: icon(SlidersHorizontal),
      },
    ],
  },
  {
    title: 'Organisation',
    items: [
      {
        key: ROUTES.ORG_ADMIN.DEPARTMENTS,
        label: 'Departments',
        icon: icon(Network),
      },
      {
        key: ROUTES.ORG_ADMIN.ROLES,
        label: 'Roles & permissions',
        icon: icon(ShieldCheck),
      },
      {
        key: ROUTES.ORG_ADMIN.USERS,
        label: 'Users',
        icon: icon(Users),
      },
      {
        key: ROUTES.ORG_ADMIN.USER_DIRECTORY,
        label: 'User directory',
        icon: icon(Users),
      },
      {
        key: ROUTES.ORG_ADMIN.WORKFLOWS,
        label: 'Workflows',
        icon: icon(Workflow),
      },
      {
        key: ROUTES.ORG_ADMIN.TEMPLATES,
        label: 'Templates',
        icon: icon(LayoutTemplate),
      },
      {
        key: ROUTES.ORG_ADMIN.REPORTS,
        label: 'Org reports',
        icon: icon(ChartColumn),
      },
      {
        key: ROUTES.ORG_ADMIN.SETTINGS,
        label: 'Org settings',
        icon: icon(SlidersHorizontal),
      },
    ],
  },
  {
    title: 'Projects & Documents',
    items: [
      {
        key: ROUTES.PROJECTS.LIST,
        label: 'Projects',
        icon: icon(FolderKanban),
      },
      {
        key: ROUTES.CLIENTS,
        label: 'Clients',
        icon: icon(Handshake),
      },
      {
        key: ROUTES.TRANSMITTALS,
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: ROUTES.DEPT_MANAGER.HANDOFFS,
        label: 'Handoff inbox',
        icon: icon(Inbox),
      },
      {
        key: ROUTES.DOCUMENTS.AI_STUDIO,
        label: 'AI Doc Studio',
        icon: icon(Sparkles),
      },
      {
        key: ROUTES.DOCUMENTS.OCR,
        label: 'OCR Archive',
        icon: icon(ScanText),
      },
      {
        key: ROUTES.DOCUMENTS.MY_FILES,
        label: 'My files',
        icon: icon(Files),
      },
      {
        key: ROUTES.DEPT_MANAGER.TEAM,
        label: 'My team',
        icon: icon(Users),
      },
      {
        key: ROUTES.DEPT_MANAGER.REPORTS,
        label: 'Dept reports',
        icon: icon(ChartColumn),
      },
    ],
  },
  {
    title: 'Reviews & Audit',
    items: [
      {
        key: ROUTES.REVIEWS.QUEUE,
        label: 'Review queue',
        icon: icon(ClipboardCheck),
      },
      {
        key: ROUTES.REVIEWS.APPROVED,
        label: 'Approved',
        icon: icon(BadgeCheck),
      },
      {
        key: ROUTES.AUDIT,
        label: 'Audit trail',
        icon: icon(History),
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
        key: ROUTES.ORG_ADMIN.USER_DIRECTORY,
        label: 'User directory',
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
      {
        key: ROUTES.CLIENTS,
        label: 'Clients',
        icon: icon(Handshake),
      },
      {
        key: ROUTES.TRANSMITTALS,
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: ROUTES.DOCUMENTS.OCR,
        label: 'OCR Archive',
        icon: icon(ScanText),
      },
      {
        key: ROUTES.DOCUMENTS.AI_STUDIO,
        label: 'AI Doc Studio',
        icon: icon(Sparkles),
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
        key: '/ocr',
        label: 'OCR Archive',
        icon: icon(ScanText),
      },
      {
        key: '/transmittals',
        label: 'Client transmittals',
        icon: icon(Send),
      },
      {
        key: ROUTES.CLIENTS,
        label: 'Clients',
        icon: icon(Handshake),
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
        key: '/ocr',
        label: 'OCR Archive',
        icon: icon(ScanText),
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
        key: ROUTES.CLIENTS,
        label: 'Clients',
        icon: icon(Handshake),
      },
      {
        key: '/ocr',
        label: 'OCR Archive',
        icon: icon(ScanText),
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

const ROLE_MENU_MAP: Record<string, MenuSection[]> = {
  [SUPER_ADMIN]: superAdminMenuSections,
  [ORG_ADMIN]: orgAdminMenuSections,
  COMPANY_ADMIN: orgAdminMenuSections,
  [DEPT_MANAGER]: deptManagerMenuSections,
  MANAGER: deptManagerMenuSections,
  [ENGINEER]: engineerMenuSections,
  EMPLOYEE: engineerMenuSections,
  [REVIEWER]: reviewerMenuSections,
};

/**
 * Returns the relevant menu sections according to the active user role.
 */
export const getMenuSectionsForRole = (
  role: string = SUPER_ADMIN,
  headDepartmentIds: string[] = []
): MenuSection[] => {
  if (!role) return superAdminMenuSections;
  const normalized = role
    .toUpperCase()
    .replace(/^ROLE_/, '')
    .replace(/[\s-]+/g, '_');
  const base = ROLE_MENU_MAP[normalized] || engineerMenuSections;

  if (normalized === 'EMPLOYEE' && headDepartmentIds.length > 0) {
    return [
      ...base,
      {
        title: 'Department Head',
        items: [
          {
            key: ROUTES.REVIEWS.QUEUE,
            label: 'Review queue',
            icon: icon(ClipboardCheck),
          },
          {
            key: ROUTES.DEPT_MANAGER.HANDOFFS,
            label: 'Handoff inbox',
            icon: icon(Inbox),
          },
          {
            key: ROUTES.CLIENTS,
            label: 'Clients',
            icon: icon(Handshake),
          },
          {
            key: ROUTES.TRANSMITTALS,
            label: 'Client transmittals',
            icon: icon(Send),
          },
        ],
      },
    ];
  }
  return base;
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
