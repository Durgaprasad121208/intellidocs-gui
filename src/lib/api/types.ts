/**
 * Backend DTO Request & Response Types
 * Matches com.intellidocs.api.dto.*
 */


export interface ApiResponse<T> {
  data: T;
  message: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

/* ==========================================================================
   Auth
   ========================================================================== */
export interface LoginRequest {
  userName: string;
  password: string;
}

export interface ForgetPasswordRequest {
  newPassword: string;
  confirmPassword: string;
}

export interface JwtResponse {
  accessToken: string;
  refreshToken: string;
  type: string;
  username: string;
  userId: string;
  name: string;
  role?: string;
  roleId?: string;
  companyId?: string;
  departmentId?: string;
  departmentName?: string;
  permissions?: RoleModulePermission[];
  headDepartmentIds?: string[];
}

export interface UserMeResponse {
  userId: string;
  username: string;
  name: string;
  role?: string;
  roleId?: string;
  companyId?: string;
  departmentId?: string;
  departmentName?: string;
  permissions?: RoleModulePermission[];
  headDepartmentIds?: string[];
}

/* ==========================================================================
   Companies
   ========================================================================== */
export interface CompanyRequest {
  name: string;
  registrationNumber?: string;
  industry?: string;
  homeCountry?: string;
  portalURL?: string;
  email: string;
  adminFirstName?: string;
  adminLastName?: string;
  adminEmail?: string;
  adminPhoneNumber?: string;
  webSite?: string;
  workAddress?: string;
  officeAddress?: string;
  city?: string;
  postCode?: string;
  state?: string;
  countryOrRegion?: string;
  telephone?: string;
  fax?: string;
}

export interface CompanyResponse {
  id: string;
  name: string;
  registrationNumber?: string;
  industry?: string;
  homeCountry?: string;
  portalURL?: string;
  email: string;
  webSite?: string;
  workAddress?: string;
  officeAddress?: string;
  city?: string;
  postCode?: string;
  state?: string;
  countryOrRegion?: string;
  telephone?: string;
  fax?: string;
  createdAt?: string;
  updatedAt?: string;
}

/* ==========================================================================
   Departments
   ========================================================================== */
export interface DepartmentRequest {
  departmentName: string;
  code: string;
  description?: string;
  companyId: string;
  departmentHeadId?: string;
}

export interface DepartmentResponse {
  id: string;
  departmentName: string;
  code: string;
  description?: string;
  departmentHeadId?: string;
  departmentHeadName?: string;
  departmentHeadEmail?: string;
  companyResponse?: CompanyResponse;
  generatedPassword?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentInfoResponse {
  id: string;
  name: string;
  departmentHeadId?: string;
  departmentHeadName?: string;
}

/* ==========================================================================
   Roles
   ========================================================================== */
export interface RoleRequest {
  name: string;
  companyId: string;
}

export interface RoleModulePermission {
  key: string;
  module: string;
  iconName: 'projects' | 'documents' | 'ai' | 'handoffs' | 'users' | 'audit';
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export interface RoleResponse {
  id: string;
  name: string;
  companyId: string;
  companyName?: string;
  permissions?: RoleModulePermission[];
  createdAt?: string;
  updatedAt?: string;
}

/* ==========================================================================
   Users
   ========================================================================== */
export interface UserRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email: string;
  roleId: string;
  companyId: string;
  departmentId: string;
}

export interface UserResponse {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email: string;
  roleResponse?: RoleResponse;
  departmentResponse?: DepartmentResponse;
  companyResponse?: CompanyResponse;
  generatedPassword?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmployeeInfoResponse {
  id: string;
  firstName: string;
  lastName: string;
}

export interface UserDirectoryResponse {
  id: string;
  userName: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  roleName?: string;
  companyName?: string;
  departmentName?: string;
  createdAt?: string;
}

/* ==========================================================================
   Projects
   ========================================================================== */
export interface ProjectRequest {
  code?: string;
  name: string;
  client?: string;
  description?: string;
  stage?: string;
  priority?: string;
  progress?: number;
  startDate?: string;
  endDate?: string;
}

export interface ProjectResponse {
  id: string;
  code?: string;
  name: string;
  client?: string;
  description?: string;
  companyId?: string;
  companyName?: string;
  activeDepartmentId?: string;
  activeDepartmentName?: string;
  activeProjectDepartmentId?: string;
  stage?: string;
  priority?: string;
  progress?: number;
  startDate?: string;
  endDate?: string;
}

/* ==========================================================================
   Project Departments
   ========================================================================== */
export interface ProjectDepartmentRequest {
  projectId: string;
  departmentId: string;
  employeeIds?: string[];
}

export interface ProjectDepartmentEmpRequest {
  employeeIds: string[];
}

export interface ProjectDepartmentResponse {
  id: string;
  projectId: string;
  employeeInfoResponse: EmployeeInfoResponse[];
  departmentInfoResponse: DepartmentInfoResponse;
}

/* ==========================================================================
   Project Documents
   ========================================================================== */
export interface ProjectDocumentsRequest {
  projectDepartmentId: string;
  folderId?: string;
  documentName: string;
  documentUrl: File;
  description?: string;
}

export type DocumentReviewStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'APPROVED'
  | 'CHANGES_REQUESTED';

export interface ProjectDocumentsResponse {
  id: string;
  documentName: string;
  documentUrl: string;
  uploadedById?: string;
  uploadedByName?: string;
  description?: string;
  projectId?: string;
  projectName?: string;
  departmentId?: string;
  departmentName?: string;
  folderId?: string;
  folderName?: string;
  version?: string;
  reviewStatus?: DocumentReviewStatus;
  reviewComments?: string;
  reviewedById?: string;
  reviewedByName?: string;
  submittedAt?: string;
  reviewedAt?: string;
  createdAt?: string;
  clientShareStatus?: ClientShareStatus;
  lastClientName?: string;
  lastClientEmail?: string;
  lastClientRemarks?: string;
  lastSentToClientAt?: string;
  lastClientRespondedAt?: string;
  lastClientShareUrl?: string;
}

/* ==========================================================================
   Project Folders
   ========================================================================== */
export interface ProjectFolderRequest {
  projectId: string;
  departmentId?: string;
  projectDepartmentId?: string;
  parentFolderId?: string;
  folderName: string;
  description?: string;
  subFolders?: string[];
}

export interface ProjectFolderResponse {
  id: string;
  projectId: string;
  departmentId: string;
  departmentName?: string;
  projectDepartmentId?: string;
  parentFolderId?: string;
  folderName: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  subFolders?: ProjectFolderResponse[];
}

/* ==========================================================================
   Project Handovers
   ========================================================================== */
export interface ProjectHandoverRequest {
  projectId: string;
  fromProjectDepartmentId?: string;
  toProjectDepartmentId?: string;
  toDepartmentId?: string;
  toEmployeeIds?: string[];
  remarks?: string;
}

export interface ProjectHandoverResponse {
  id: string;
  projectId: string;
  projectName?: string;
  fromProjectDepartmentId: string;
  toProjectDepartmentId: string;
  fromDepartmentId?: string;
  fromDepartmentName?: string;
  toDepartmentId?: string;
  toDepartmentName?: string;
  handedOverById?: string;
  handedOverByName?: string;
  remarks?: string;
  handedOverAt?: string;
}

/* ==========================================================================
   AI Studio Chat History
   ========================================================================== */
export interface AiChatRequest {
  projectKey: string;
  template?: string;
  role: 'user' | 'assistant';
  message: string;
  documentSnapshot?: string;
}

export interface AiChatResponse {
  id: string;
  projectKey: string;
  template?: string;
  role: 'user' | 'assistant';
  message: string;
  documentSnapshot?: string;
  createdAt?: string;
}

/* ==========================================================================
   Document Versions
   ========================================================================== */
export interface DocumentVersionUploadRequest {
  documentId: string;
  file: File;
  versionLabel?: string;
  summary?: string;
}

export interface DocumentVersionResponse {
  id: string;
  documentId: string;
  projectId?: string;
  projectName?: string;
  departmentId?: string;
  departmentName?: string;
  documentName: string;
  version: string;
  documentUrl?: string;
  summary?: string;
  reviewStatus?: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'CHANGES_REQUESTED' | string;
  uploadedById?: string;
  uploadedByName?: string;
  createdAt?: string;
}

/* ==========================================================================
   Audit Logs
   ========================================================================== */
export interface AuditLogResponse {
  id: string;
  eventId?: string;
  actorId?: string;
  actorName?: string;
  actorEmail?: string;
  organisationId?: string;
  organisationName?: string;
  departmentName?: string;
  category?: string;
  action: string;
  target?: string;
  severity?: 'Info' | 'Warning' | 'Critical' | string;
  ipAddress?: string;
  details?: string;
  createdAt?: string;
}

export interface FolderWithFiles {
  folderId: string;
  parentFolderId?: string;
  folderName: string;
  description?: string;
  createdBy?: string;
  createdAt?: string;
  subFolders?: FolderWithFiles[];
  files: ProjectDocumentsResponse[];
}

export interface ProjectDepartmentTreeResponse {
  departmentId: string;
  departmentName: string;
  projectDepartmentId?: string;
  folders: FolderWithFiles[];
  rootFiles: ProjectDocumentsResponse[];
}

/* ==========================================================================
   Clients & External Document Sharing
   ========================================================================== */
export type ClientStatus = 'ACTIVE' | 'INACTIVE';

export interface ClientRequest {
  name: string;
  organizationName?: string;
  email: string;
  phone?: string;
  address?: string;
  notes?: string;
  status?: ClientStatus;
  companyId?: string;
}

export interface ClientResponse {
  id: string;
  name: string;
  organizationName?: string;
  email: string;
  phone?: string;
  address?: string;
  notes?: string;
  status: ClientStatus;
  companyId?: string;
  companyName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type ClientShareStatus = 'SENT' | 'ACCEPTED' | 'REMARKS_ADDED';
export type ClientShareType = 'DOCUMENT' | 'FOLDER';

export interface ClientShareDocumentItem {
  documentId: string;
  documentName: string;
  documentVersion?: string;
  documentUrl?: string;
  documentDescription?: string;
  folderId?: string;
  folderName?: string;
  status: ClientShareStatus;
  clientRemarks?: string;
  respondedAt?: string;
}

export interface SendToClientRequest {
  documentId: string;
  clientId: string;
  message?: string;
  frontendBaseUrl?: string;
}

export interface SendFolderToClientRequest {
  folderId: string;
  clientId: string;
  message?: string;
  frontendBaseUrl?: string;
  includeSubfolders?: boolean;
}

export interface ClientDocumentShareResponse {
  id: string;
  shareToken: string;
  shareUrl: string;
  shareType?: ClientShareType;
  folderId?: string;
  folderName?: string;
  items?: ClientShareDocumentItem[];
  documentId?: string;
  documentName: string;
  documentVersion?: string;
  documentUrl?: string;
  projectId?: string;
  projectCode?: string;
  projectName?: string;
  departmentId?: string;
  departmentName?: string;
  clientId: string;
  clientName: string;
  clientOrganization?: string;
  clientEmail: string;
  sentById?: string;
  sentByName?: string;
  sentMessage?: string;
  status: ClientShareStatus;
  clientRemarks?: string;
  sentAt?: string;
  respondedAt?: string;
  expiresAt?: string;
  emailSent?: boolean;
}

export interface PublicClientDocumentResponse {
  shareToken: string;
  shareType?: ClientShareType;
  folderId?: string;
  folderName?: string;
  items?: ClientShareDocumentItem[];
  documentName: string;
  documentVersion?: string;
  documentUrl?: string;
  documentDescription?: string;
  projectName?: string;
  projectCode?: string;
  departmentName?: string;
  companyName?: string;
  clientName: string;
  clientOrganization?: string;
  clientEmail: string;
  sentByName?: string;
  sentMessage?: string;
  status: ClientShareStatus;
  clientRemarks?: string;
  sentAt?: string;
  respondedAt?: string;
  expiresAt?: string;
  expired?: boolean;
}

export interface ClientDocumentFeedbackRequest {
  documentId?: string;
  action: 'ACCEPT' | 'REMARKS';
  remarks?: string;
}
