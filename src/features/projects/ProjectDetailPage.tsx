'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Segmented,
  Select,
  Spin,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Upload,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { UploadFile } from 'antd/es/upload/interface';
import {
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Folder,
  FolderKanban,
  FolderOpen,
  FolderPlus,
  Mail,
  MessageSquareQuote,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Upload as UploadIcon,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton, EmptyState, FloatingDrawer } from '@/components/ui';
import {
  clientShareService,
  departmentService,
  projectDepartmentService,
  projectDocumentService,
  projectFolderService,
  projectHandoverService,
  projectService,
  userService,
  type ClientDocumentShareResponse,
  type ClientShareStatus,
  type DepartmentResponse,
  type DocumentReviewStatus,
  type EmployeeInfoResponse,
  type FolderWithFiles,
  type ProjectDepartmentResponse,
  type ProjectDepartmentTreeResponse,
  type ProjectDocumentsResponse,
  type ProjectFolderResponse,
  type ProjectHandoverResponse,
  type ProjectResponse,
  type UserResponse,
} from '@/lib/api';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/lib/utils/notification';
import { VersionHistoryTab } from './components/VersionHistoryTab';
import {
  FileAiSplitDrawer,
  type SplitDrawerFileTarget,
} from './components/FileAiSplitDrawer';
import {
  SendToClientDrawer,
  type SendFolderTarget,
} from './components/SendToClientDrawer';
import styles from './ProjectDetailPage.module.css';

export interface ProjectDetailPageProps {
  projectCode: string;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectCode,
}) => {
  const router = useRouter();
  const { userId, username, isAdmin, can, isDepartmentHead } = usePermissions();
  const [project, setProject] = useState<ProjectResponse | null>(null);
  const [projectDept, setProjectDept] =
    useState<ProjectDepartmentResponse | null>(null);
  const [projectDepts, setProjectDepts] = useState<ProjectDepartmentResponse[]>(
    []
  );
  const [folders, setFolders] = useState<ProjectFolderResponse[]>([]);
  const [projectTree, setProjectTree] = useState<
    ProjectDepartmentTreeResponse[]
  >([]);
  const [documents, setDocuments] = useState<ProjectDocumentsResponse[]>([]);
  const [clientShares, setClientShares] = useState<
    ClientDocumentShareResponse[]
  >([]);
  const [handovers, setHandovers] = useState<ProjectHandoverResponse[]>([]);
  const [departments, setDepartments] = useState<DepartmentResponse[]>([]);
  const [allUsers, setAllUsers] = useState<UserResponse[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittingDocIds, setSubmittingDocIds] = useState<
    Record<string, boolean>
  >({});

  const [deptDrawerOpen, setDeptDrawerOpen] = useState(false);
  const [empDrawerOpen, setEmpDrawerOpen] = useState(false);
  const [uploadDrawerOpen, setUploadDrawerOpen] = useState(false);
  const [folderDrawerOpen, setFolderDrawerOpen] = useState(false);
  const [handoverDrawerOpen, setHandoverDrawerOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ProjectDocumentsResponse | null>(null);
  const [editFileList, setEditFileList] = useState<UploadFile[]>([]);
  const [rejectTarget, setRejectTarget] = useState<ProjectDocumentsResponse | null>(null);
  const [rejectComments, setRejectComments] = useState('');
  const [selectedFileForAi, setSelectedFileForAi] =
    useState<SplitDrawerFileTarget | null>(null);
  const [sendClientTarget, setSendClientTarget] =
    useState<ProjectDocumentsResponse | null>(null);
  const [sendFolderTarget, setSendFolderTarget] =
    useState<SendFolderTarget | null>(null);
  const [docDeptFilter, setDocDeptFilter] = useState<string>('All');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [expandedFolderIds, setExpandedFolderIds] = useState<
    Record<string, boolean>
  >({});

  const toggleFolderExpand = (folderId: string) => {
    setExpandedFolderIds((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }));
  };

  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [deptForm] = Form.useForm<{
    departmentId: string;
    employeeIds?: string[];
  }>();
  const [empForm] = Form.useForm<{ employeeIds: string[] }>();
  const [uploadForm] = Form.useForm<{
    projectDepartmentId?: string;
    folderId?: string;
    documentName: string;
    description?: string;
  }>();
  const [folderForm] = Form.useForm<{
    departmentId: string;
    parentFolderId?: string;
    folderName: string;
    description?: string;
    subFolders?: string[];
  }>();
  const selectedFolderDeptId = Form.useWatch('departmentId', folderForm);
  const selectedAssignDeptId = Form.useWatch('departmentId', deptForm);
  const [editDocForm] = Form.useForm<{
    documentName: string;
    description?: string;
    folderId?: string;
  }>();
  const [handoverForm] = Form.useForm<{
    toDepartmentId: string;
    toEmployeeIds?: string[];
    remarks?: string;
  }>();
  const selectedTransferDeptId = Form.useWatch('toDepartmentId', handoverForm);

  const loadProjectBundle = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, deptsRes, usersRes, handoversRes, foldersRes, treeRes, sharesRes] =
        await Promise.all([
          projectService.getById(projectCode),
          departmentService.getAll(),
          userService.getAll(),
          projectHandoverService
            .getByProject(projectCode)
            .catch(() => ({ data: [] as ProjectHandoverResponse[] })),
          projectFolderService
            .getByProject(projectCode)
            .catch(() => ({ data: [] as ProjectFolderResponse[] })),
          projectFolderService
            .getTreeByProject(projectCode)
            .catch(() => ({ data: [] as ProjectDepartmentTreeResponse[] })),
          clientShareService
            .getByProject(projectCode)
            .catch(() => ({ data: [] as ClientDocumentShareResponse[] })),
        ]);

      setProject(projRes?.data ?? null);
      setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
      setAllUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      setHandovers(Array.isArray(handoversRes?.data) ? handoversRes.data : []);
      setFolders(Array.isArray(foldersRes?.data) ? foldersRes.data : []);
      setProjectTree(Array.isArray(treeRes?.data) ? treeRes.data : []);
      setClientShares(Array.isArray(sharesRes?.data) ? sharesRes.data : []);

      let loadedPd: ProjectDepartmentResponse | null = null;
      try {
        const allPdRes =
          await projectDepartmentService.getAllByProject(projectCode);
        const list = Array.isArray(allPdRes?.data) ? allPdRes.data : [];
        setProjectDepts(list);
        loadedPd = list[0] ?? null;
        setProjectDept(loadedPd);
      } catch {
        try {
          const pdRes = await projectDepartmentService.getByProject(projectCode);
          loadedPd = Array.isArray(pdRes?.data)
            ? (pdRes.data[0] ?? null)
            : (pdRes?.data ?? null);
          setProjectDept(loadedPd);
          setProjectDepts(loadedPd ? [loadedPd] : []);
        } catch {
          setProjectDept(null);
          setProjectDepts([]);
        }
      }

      try {
        const docsRes = await projectDocumentService.getByProject(projectCode);
        setDocuments(Array.isArray(docsRes?.data) ? docsRes.data : []);
      } catch {
        if (loadedPd?.departmentInfoResponse?.id) {
          try {
            const deptDocsRes = await projectDocumentService.getByDepartment(
              loadedPd.departmentInfoResponse.id
            );
            setDocuments(
              Array.isArray(deptDocsRes?.data) ? deptDocsRes.data : []
            );
          } catch {
            setDocuments([]);
          }
        } else {
          setDocuments([]);
        }
      }
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to load project details'
      );
    } finally {
      setLoading(false);
    }
  }, [projectCode]);

  useEffect(() => {
    let active = true;
    Promise.all([
      projectService.getById(projectCode),
      departmentService.getAll(),
      userService.getAll(),
      projectHandoverService
        .getByProject(projectCode)
        .catch(() => ({ data: [] as ProjectHandoverResponse[] })),
      projectFolderService
        .getByProject(projectCode)
        .catch(() => ({ data: [] as ProjectFolderResponse[] })),
      projectFolderService
        .getTreeByProject(projectCode)
        .catch(() => ({ data: [] as ProjectDepartmentTreeResponse[] })),
      clientShareService
        .getByProject(projectCode)
        .catch(() => ({ data: [] as ClientDocumentShareResponse[] })),
    ])
      .then(
        async ([
          projRes,
          deptsRes,
          usersRes,
          handoversRes,
          foldersRes,
          treeRes,
          sharesRes,
        ]) => {
          if (!active) return;
          setProject(projRes?.data ?? null);
          setDepartments(Array.isArray(deptsRes?.data) ? deptsRes.data : []);
          setAllUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
          setHandovers(
            Array.isArray(handoversRes?.data) ? handoversRes.data : []
          );
          setFolders(Array.isArray(foldersRes?.data) ? foldersRes.data : []);
          setProjectTree(Array.isArray(treeRes?.data) ? treeRes.data : []);
          setClientShares(Array.isArray(sharesRes?.data) ? sharesRes.data : []);

          let loadedPd: ProjectDepartmentResponse | null = null;
          try {
            const allPdRes =
              await projectDepartmentService.getAllByProject(projectCode);
            if (!active) return;
            const list = Array.isArray(allPdRes?.data) ? allPdRes.data : [];
            setProjectDepts(list);
            loadedPd = list[0] ?? null;
            setProjectDept(loadedPd);
          } catch {
            try {
              const pdRes =
                await projectDepartmentService.getByProject(projectCode);
              if (!active) return;
              loadedPd = Array.isArray(pdRes?.data)
                ? (pdRes.data[0] ?? null)
                : (pdRes?.data ?? null);
              setProjectDept(loadedPd);
              setProjectDepts(loadedPd ? [loadedPd] : []);
            } catch {
              if (active) {
                setProjectDept(null);
                setProjectDepts([]);
              }
            }
          }

          try {
            const docsRes = await projectDocumentService.getByProject(projectCode);
            if (!active) return;
            setDocuments(Array.isArray(docsRes?.data) ? docsRes.data : []);
          } catch {
            if (loadedPd?.departmentInfoResponse?.id) {
              try {
                const deptDocsRes = await projectDocumentService.getByDepartment(
                  loadedPd.departmentInfoResponse.id
                );
                if (!active) return;
                setDocuments(
                  Array.isArray(deptDocsRes?.data) ? deptDocsRes.data : []
                );
              } catch {
                if (active) setDocuments([]);
              }
            } else if (active) {
              setDocuments([]);
            }
          }
        })
      .catch((err) => {
        if (!active) return;
        notify.error(
          err instanceof Error ? err.message : 'Failed to load project details'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [projectCode]);

  const handleAssignDepartment = async (values: {
    departmentId: string;
    employeeIds?: string[];
  }) => {
    setSubmitting(true);
    try {
      await projectDepartmentService.create({
        projectId: projectCode,
        departmentId: values.departmentId,
        employeeIds: values.employeeIds,
      });
      notify.success('Department assigned to project.');
      setDeptDrawerOpen(false);
      deptForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to assign department'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeProjectDept = useMemo(() => {
    if (project?.activeProjectDepartmentId) {
      const byPd = projectDepts.find(
        (pd) => pd.id === project.activeProjectDepartmentId
      );
      if (byPd) return byPd;
    }
    if (project?.activeDepartmentId) {
      const byDept = projectDepts.find(
        (pd) => pd.departmentInfoResponse?.id === project.activeDepartmentId
      );
      if (byDept) return byDept;
    }
    return projectDept;
  }, [project, projectDept, projectDepts]);

  const activeDeptId =
    project?.activeDepartmentId ?? activeProjectDept?.departmentInfoResponse?.id;
  const activeDeptName =
    project?.activeDepartmentName ?? activeProjectDept?.departmentInfoResponse?.name;
  const activeDeptHeadId =
    activeProjectDept?.departmentInfoResponse?.departmentHeadId ??
    departments.find((d) => d.id === activeDeptId)?.departmentHeadId;
  const activeDeptHeadName =
    activeProjectDept?.departmentInfoResponse?.departmentHeadName ??
    departments.find((d) => d.id === activeDeptId)?.departmentHeadName;

  const isCurrentDeptHead = Boolean(userId && activeDeptHeadId === userId);
  const canCreateDoc = can('documents', 'create');
  const canEditDoc = can('documents', 'edit');
  const canManageProjectStructure = isAdmin || can('projects', 'edit');
  const canManageTeam =
    isAdmin || can('projects', 'edit') || isCurrentDeptHead;
  const canCreateFolders = isAdmin || can('documents', 'create');
  const canDeleteFolders = isAdmin || can('documents', 'delete');
  const canTransferProject =
    Boolean(activeProjectDept) && (isAdmin || isCurrentDeptHead);

  const userUploadablePd = useMemo(() => {
    if (isAdmin) return activeProjectDept ?? projectDept;
    if (!userId) return null;
    if (activeProjectDept) {
      const inActive =
        activeProjectDept.employeeInfoResponse?.some((e) => e.id === userId) ||
        activeProjectDept.departmentInfoResponse?.departmentHeadId === userId;
      if (inActive) return activeProjectDept;
    }
    return null;
  }, [activeProjectDept, isAdmin, projectDept, userId]);

  const canUploadDoc = canCreateDoc && Boolean(userUploadablePd);

  const activeDeptDocs = useMemo(
    () =>
      activeDeptId
        ? documents.filter((d) => d.departmentId === activeDeptId)
        : [],
    [activeDeptId, documents]
  );
  const unapprovedActiveDocs = useMemo(
    () => activeDeptDocs.filter((d) => d.reviewStatus !== 'APPROVED'),
    [activeDeptDocs]
  );
  const readyToTransfer =
    activeDeptDocs.length > 0 && unapprovedActiveDocs.length === 0;

  const handleAddEmployees = async (values: { employeeIds: string[] }) => {
    const targetPd = activeProjectDept ?? projectDept;
    if (!targetPd) return;
    setSubmitting(true);
    try {
      await projectDepartmentService.addEmployees(targetPd.id, {
        employeeIds: values.employeeIds,
      });
      notify.success('Employees assigned to project department.');
      setEmpDrawerOpen(false);
      empForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to assign employees'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveEmployee = async (employeeId: string) => {
    const targetPd = activeProjectDept ?? projectDept;
    if (!targetPd) return;
    try {
      await projectDepartmentService.removeEmployees(targetPd.id, {
        employeeIds: [employeeId],
      });
      notify.success('Employee removed from project department.');
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to remove employee'
      );
    }
  };

  const handleUploadDocument = async (values: {
    projectDepartmentId?: string;
    folderId?: string;
    documentName: string;
    description?: string;
  }) => {
    const targetPdId = values.projectDepartmentId || projectDept?.id;
    if (!targetPdId) {
      notify.warning('Assign a department to this project first.');
      return;
    }
    const rawFile = fileList[0]?.originFileObj;
    if (!rawFile) {
      notify.warning('Please select a file to upload.');
      return;
    }
    setSubmitting(true);
    try {
      const uploadRes = await projectDocumentService.upload({
        projectDepartmentId: targetPdId,
        folderId: values.folderId || activeFolderId || undefined,
        documentName: values.documentName.trim(),
        documentUrl: rawFile,
        description: values.description?.trim() || undefined,
      });
      if (uploadRes?.data) {
        setDocuments((prev) => [uploadRes.data, ...prev]);
      }
      notify.success('Document uploaded.');
      setUploadDrawerOpen(false);
      uploadForm.resetFields();
      setFileList([]);
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to upload document'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateFolder = async (values: {
    departmentId: string;
    parentFolderId?: string;
    folderName: string;
    description?: string;
    subFolders?: string[];
  }) => {
    setSubmitting(true);
    try {
      const matchedPd = projectDepts.find(
        (pd) => pd.departmentInfoResponse?.id === values.departmentId
      );
      const cleanedSubFolders = (values.subFolders ?? [])
        .map((name) => name?.trim())
        .filter((name): name is string => Boolean(name));

      const res = await projectFolderService.create({
        projectId: projectCode,
        departmentId: values.departmentId,
        projectDepartmentId: matchedPd?.id,
        parentFolderId: values.parentFolderId || undefined,
        folderName: values.folderName.trim(),
        description: values.description?.trim() || undefined,
        subFolders: cleanedSubFolders.length > 0 ? cleanedSubFolders : undefined,
      });
      if (res?.data) {
        const createdList = [res.data, ...(res.data.subFolders ?? [])];
        setFolders((prev) => [...prev, ...createdList]);
        setExpandedFolderIds((prev) => ({
          ...prev,
          ...(values.parentFolderId ? { [values.parentFolderId]: true } : {}),
          ...(cleanedSubFolders.length > 0 ? { [res.data.id]: true } : {}),
        }));
      }
      const subCount = res?.data?.subFolders?.length ?? 0;
      notify.success(
        subCount > 0
          ? `Folder "${values.folderName.trim()}" created with ${subCount} inbuilt ${subCount === 1 ? 'subfolder' : 'subfolders'}.`
          : `Folder "${values.folderName.trim()}" created.`
      );
      setFolderDrawerOpen(false);
      folderForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to create folder'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    try {
      await projectFolderService.remove(folderId);
      setFolders((prev) => prev.filter((f) => f.id !== folderId));
      if (activeFolderId === folderId) {
        setActiveFolderId(null);
      }
      notify.success('Folder deleted.');
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete folder'
      );
    }
  };

  const updateFolderDocRecursive = (
    folder: FolderWithFiles,
    updatedDoc: ProjectDocumentsResponse
  ): FolderWithFiles => ({
    ...folder,
    files: folder.files?.map((f) => (f.id === updatedDoc.id ? updatedDoc : f)),
    subFolders: folder.subFolders?.map((sub) =>
      updateFolderDocRecursive(sub, updatedDoc)
    ),
  });

  const removeFolderDocRecursive = (
    folder: FolderWithFiles,
    docId: string
  ): FolderWithFiles => ({
    ...folder,
    files: folder.files?.filter((f) => f.id !== docId),
    subFolders: folder.subFolders?.map((sub) =>
      removeFolderDocRecursive(sub, docId)
    ),
  });

  const syncDocumentUpdate = (updatedDoc: ProjectDocumentsResponse) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d))
    );
    setProjectTree((prev) =>
      prev.map((dept) => ({
        ...dept,
        rootFiles: dept.rootFiles?.map((f) =>
          f.id === updatedDoc.id ? updatedDoc : f
        ),
        folders: dept.folders.map((folder) =>
          updateFolderDocRecursive(folder, updatedDoc)
        ),
      }))
    );
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      await projectDocumentService.remove(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      setProjectTree((prev) =>
        prev.map((dept) => ({
          ...dept,
          rootFiles: dept.rootFiles?.filter((f) => f.id !== docId),
          folders: dept.folders.map((folder) =>
            removeFolderDocRecursive(folder, docId)
          ),
        }))
      );
      notify.success('Document deleted.');
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete document'
      );
    }
  };

  const handleUpdateDocument = async (values: {
    documentName: string;
    description?: string;
    folderId?: string;
  }) => {
    if (!editingDoc) return;
    setSubmitting(true);
    try {
      const rawFile = editFileList[0]?.originFileObj;
      await projectDocumentService.update(editingDoc.id, {
        documentName: values.documentName.trim(),
        description: values.description?.trim() || '',
        folderId: values.folderId || undefined,
        documentUrl: rawFile,
      });
      notify.success(`Updated "${values.documentName.trim()}".`);
      setEditingDoc(null);
      editDocForm.resetFields();
      setEditFileList([]);
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to update document'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveDoc = async (doc: ProjectDocumentsResponse) => {
    try {
      const res = await projectDocumentService.approve(doc.id, 'Approved');
      if (res?.data) {
        syncDocumentUpdate(res.data);
      }
      notify.success(`${doc.documentName} approved.`);
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to approve document'
      );
    }
  };

  const handleConfirmRejectDoc = async () => {
    if (!rejectTarget) return;
    if (!rejectComments.trim()) {
      notify.warning('Please enter feedback or requested changes.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await projectDocumentService.reject(
        rejectTarget.id,
        rejectComments.trim()
      );
      if (res?.data) {
        syncDocumentUpdate(res.data);
      }
      notify.info(`Changes requested for ${rejectTarget.documentName}.`);
      setRejectTarget(null);
      setRejectComments('');
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to request changes'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateHandover = async (values: {
    toDepartmentId: string;
    toEmployeeIds?: string[];
    remarks?: string;
  }) => {
    if (!activeProjectDept) {
      notify.warning('No active department assigned to this project.');
      return;
    }
    setSubmitting(true);
    try {
      await projectHandoverService.create({
        projectId: projectCode,
        fromProjectDepartmentId: activeProjectDept.id,
        toDepartmentId: values.toDepartmentId,
        toEmployeeIds:
          values.toEmployeeIds && values.toEmployeeIds.length > 0
            ? values.toEmployeeIds
            : undefined,
        remarks: values.remarks?.trim() || undefined,
      });
      notify.success('Project transferred to the selected department.');
      setHandoverDrawerOpen(false);
      handoverForm.resetFields();
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to transfer project'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteHandover = async (id: string) => {
    try {
      await projectHandoverService.remove(id);
      setHandovers((prev) => prev.filter((h) => h.id !== id));
      notify.success('Handover deleted.');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to delete handover'
      );
    }
  };

  const handleSubmitDocumentReview = async (doc: ProjectDocumentsResponse) => {
    if (submittingDocIds[doc.id]) return;
    setSubmittingDocIds((prev) => ({ ...prev, [doc.id]: true }));
    try {
      const res = await projectDocumentService.submitForReview(doc.id);
      const updatedDoc: ProjectDocumentsResponse = {
        ...doc,
        ...(res?.data ?? {}),
        reviewStatus: res?.data?.reviewStatus ?? 'PENDING',
      };
      syncDocumentUpdate(updatedDoc);
      notify.success(`${doc.documentName} submitted for review.`);
      await loadProjectBundle();
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to submit for review'
      );
    } finally {
      setSubmittingDocIds((prev) => {
        const next = { ...prev };
        delete next[doc.id];
        return next;
      });
    }
  };

  const docStatusMeta: Record<
    DocumentReviewStatus,
    { label: string; color: string }
  > = {
    DRAFT: { label: 'Draft', color: 'default' },
    PENDING: { label: 'Submitted', color: 'processing' },
    APPROVED: { label: 'Approved', color: 'success' },
    CHANGES_REQUESTED: { label: 'Changes requested', color: 'error' },
  };

  const documentColumns: ColumnsType<ProjectDocumentsResponse> = [
    {
      title: 'Document',
      key: 'documentName',
      render: (_, record) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 500,
          }}
        >
          <FileText size={15} color="var(--color-primary)" />
          {record.documentName}
        </span>
      ),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (desc?: string) => desc || '—',
    },
    {
      title: 'Department',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (dept?: string) =>
        dept ? <Tag style={{ margin: 0 }}>{dept}</Tag> : '—',
    },
    {
      title: 'Folder',
      dataIndex: 'folderName',
      key: 'folderName',
      render: (folder?: string) =>
        folder ? (
          <Tag
            icon={<Folder size={11} style={{ marginRight: 4 }} />}
            style={{ margin: 0 }}
          >
            {folder}
          </Tag>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>Root</span>
        ),
    },
    {
      title: 'Uploaded by',
      dataIndex: 'uploadedByName',
      key: 'uploadedByName',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Status',
      key: 'reviewStatus',
      render: (_, record) => {
        const status = record.reviewStatus ?? 'DRAFT';
        const meta = docStatusMeta[status] ?? docStatusMeta.DRAFT;
        return (
          <Tooltip title={record.reviewComments || undefined}>
            <Tag color={meta.color} style={{ borderRadius: 9999, margin: 0 }}>
              {meta.label}
            </Tag>
          </Tooltip>
        );
      },
    },
    {
      title: 'Client Status',
      key: 'clientShareStatus',
      render: (_, record) => {
        const cStatus = record.clientShareStatus as ClientShareStatus | undefined;
        if (!cStatus) {
          return <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Not sent</span>;
        }
        const metaMap: Record<ClientShareStatus, { label: string; color: string }> = {
          SENT: { label: 'Sent to client', color: 'processing' },
          ACCEPTED: { label: 'Client accepted', color: 'success' },
          REMARKS_ADDED: { label: 'Client remarks', color: 'warning' },
        };
        const cMeta = metaMap[cStatus] ?? metaMap.SENT;
        const tip = [
          record.lastClientName ? `Client: ${record.lastClientName}` : null,
          record.lastClientRemarks ? `Remarks: ${record.lastClientRemarks}` : null,
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          <Tooltip title={tip || undefined}>
            <Tag color={cMeta.color} style={{ borderRadius: 9999, margin: 0 }}>
              {cMeta.label}
            </Tag>
          </Tooltip>
        );
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 340,
      render: (_, record) => {
        const status = record.reviewStatus ?? 'DRAFT';
        const isDocOwner = Boolean(
          (userId && record.uploadedById === userId) ||
            (username &&
              record.uploadedByName?.toLowerCase() === username.toLowerCase())
        );
        const canApproveDoc =
          status === 'PENDING' &&
          (isAdmin || isDepartmentHead(record.departmentId));
        const canSendToClient =
          isAdmin || isDepartmentHead(record.departmentId);
        return (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            {isDocOwner && (status === 'DRAFT' || status === 'CHANGES_REQUESTED') && (
              <CustomButton
                size="small"
                variant="primary"
                icon={<Send size={12} />}
                loading={Boolean(submittingDocIds[record.id])}
                disabled={Boolean(submittingDocIds[record.id])}
                onClick={() => void handleSubmitDocumentReview(record)}
              >
                Submit
              </CustomButton>
            )}
            {canApproveDoc && (
              <>
                <CustomButton
                  size="small"
                  variant="primary"
                  icon={<Check size={12} />}
                  onClick={() => void handleApproveDoc(record)}
                >
                  Approve
                </CustomButton>
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<X size={12} />}
                  onClick={() => {
                    setRejectTarget(record);
                    setRejectComments('');
                  }}
                >
                  Reject
                </CustomButton>
              </>
            )}
            {canSendToClient && (
              <Tooltip title="Send document to client">
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<Mail size={13} />}
                  onClick={() => setSendClientTarget(record)}
                >
                  Send to client
                </CustomButton>
              </Tooltip>
            )}
            {record.documentUrl && (
              <Tooltip title="Open file">
                <CustomButton
                  size="small"
                  variant="ghost"
                  icon={<ExternalLink size={14} />}
                  onClick={() => window.open(record.documentUrl, '_blank')}
                />
              </Tooltip>
            )}
            <Tooltip
              title={
                record.lastClientRemarks
                  ? 'Reach client remarks with AI'
                  : 'Inspect with AI'
              }
            >
              <CustomButton
                size="small"
                variant={record.lastClientRemarks ? 'ai' : 'ghost'}
                icon={<Sparkles size={14} />}
                onClick={() =>
                  setSelectedFileForAi({
                    fileKey: record.id,
                    fileName: record.documentName,
                    dept:
                      record.departmentName ??
                      projectDept?.departmentInfoResponse?.name ??
                      'Department',
                    version: record.version || 'Rev A',
                    documentUrl: record.documentUrl,
                    lines: [
                      `Document: ${record.documentName}`,
                      record.description
                        ? `Description: ${record.description}`
                        : 'No description provided.',
                    ],
                    clientRemarks: record.lastClientRemarks
                      ? {
                          clientName: record.lastClientName || 'Client',
                          clientEmail: record.lastClientEmail,
                          status: record.clientShareStatus,
                          remarks: record.lastClientRemarks,
                          respondedAt: record.lastClientRespondedAt,
                        }
                      : undefined,
                  })
                }
              />
            </Tooltip>
            {isDocOwner && canEditDoc && (
              <Tooltip title="Update document">
                <CustomButton
                  size="small"
                  variant="ghost"
                  icon={<Pencil size={14} />}
                  onClick={() => {
                    setEditingDoc(record);
                    editDocForm.setFieldsValue({
                      documentName: record.documentName,
                      description: record.description ?? '',
                      folderId: record.folderId ?? undefined,
                    });
                    setEditFileList([]);
                  }}
                />
              </Tooltip>
            )}
            {isDocOwner && (
              <Popconfirm
                title="Delete document"
                description={`Delete ${record.documentName}?`}
                okText="Delete"
                cancelText="Cancel"
                okButtonProps={{ danger: true }}
                onConfirm={() => void handleDeleteDocument(record.id)}
              >
                <Tooltip title="Delete">
                  <CustomButton
                    size="small"
                    variant="ghost"
                    icon={<Trash2 size={14} />}
                  />
                </Tooltip>
              </Popconfirm>
            )}
          </div>
        );
      },
    },
  ];

  const handoverColumns: ColumnsType<ProjectHandoverResponse> = [
    {
      title: 'From department',
      dataIndex: 'fromDepartmentName',
      key: 'fromDepartmentName',
      render: (val?: string) => <Tag>{val || '—'}</Tag>,
    },
    {
      title: 'To department',
      dataIndex: 'toDepartmentName',
      key: 'toDepartmentName',
      render: (val?: string) => <Tag color="success">{val || '—'}</Tag>,
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      render: (val?: string) => val || '—',
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      width: 80,
      render: (_, record) => (
        <Popconfirm
          title="Delete handover"
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
          onConfirm={() => void handleDeleteHandover(record.id)}
        >
          <CustomButton size="small" variant="ghost" icon={<Trash2 size={14} />} />
        </Popconfirm>
      ),
    },
  ];

  const assignedEmployees: EmployeeInfoResponse[] = useMemo(
    () => (activeProjectDept ?? projectDept)?.employeeInfoResponse ?? [],
    [activeProjectDept, projectDept]
  );

  const docDepartmentNames = useMemo(() => {
    const names = new Set<string>();
    projectDepts.forEach((pd) => {
      if (pd.departmentInfoResponse?.name) {
        names.add(pd.departmentInfoResponse.name);
      }
    });
    folders.forEach((f) => {
      if (f.departmentName) names.add(f.departmentName);
    });
    documents.forEach((d) => {
      names.add(d.departmentName || 'Unassigned');
    });
    return Array.from(names);
  }, [documents, folders, projectDepts]);

  const activeFolder = useMemo(
    () => folders.find((f) => f.id === activeFolderId) ?? null,
    [activeFolderId, folders]
  );

  const folderPathMap = useMemo(() => {
    const byId = new Map<string, ProjectFolderResponse>();
    folders.forEach((f) => byId.set(f.id, f));
    const paths = new Map<string, string>();
    folders.forEach((f) => {
      const segments: string[] = [];
      const visited = new Set<string>();
      let curr: ProjectFolderResponse | undefined = f;
      while (curr && !visited.has(curr.id)) {
        visited.add(curr.id);
        segments.unshift(curr.folderName);
        curr = curr.parentFolderId ? byId.get(curr.parentFolderId) : undefined;
      }
      paths.set(f.id, segments.join(' / '));
    });
    return paths;
  }, [folders]);

  const openFolderDrawer = (parentFolder?: {
    folderId: string;
    departmentId?: string;
  }) => {
    const matchedPd =
      projectDepts.find(
        (pd) => pd.departmentInfoResponse?.name === docDeptFilter
      ) ?? projectDept;
    folderForm.setFieldsValue({
      departmentId:
        parentFolder?.departmentId ?? matchedPd?.departmentInfoResponse?.id,
      parentFolderId: parentFolder?.folderId,
      folderName: '',
      description: '',
      subFolders: [],
    });
    setFolderDrawerOpen(true);
  };

  const openUploadDrawer = (presetFolderId?: string, presetPdId?: string) => {
    const matchedPd =
      (presetPdId
        ? projectDepts.find((pd) => pd.id === presetPdId)
        : undefined) ??
      (activeFolder?.projectDepartmentId
        ? projectDepts.find((pd) => pd.id === activeFolder.projectDepartmentId)
        : undefined) ??
      userUploadablePd ??
      activeProjectDept ??
      projectDept;
    uploadForm.setFieldsValue({
      projectDepartmentId: matchedPd?.id,
      folderId: presetFolderId ?? activeFolderId ?? undefined,
      documentName: '',
      description: '',
    });
    setFileList([]);
    setUploadDrawerOpen(true);
  };

  const visibleDeptTree = useMemo(() => {
    const source: ProjectDepartmentTreeResponse[] =
      projectTree.length > 0
        ? projectTree
        : docDepartmentNames.map((deptName) => {
          const deptFolders = folders.filter(
            (f) => f.departmentName === deptName
          );
          const deptDocs = documents.filter(
            (d) => (d.departmentName || 'Unassigned') === deptName
          );
          const nodeMap = new Map<string, FolderWithFiles>();
          deptFolders.forEach((f) => {
            nodeMap.set(f.id, {
              folderId: f.id,
              parentFolderId: f.parentFolderId,
              folderName: f.folderName,
              description: f.description,
              createdBy: f.createdBy,
              createdAt: f.createdAt,
              subFolders: [],
              files: deptDocs.filter((d) => d.folderId === f.id),
            });
          });
          const rootFolders: FolderWithFiles[] = [];
          deptFolders.forEach((f) => {
            const node = nodeMap.get(f.id)!;
            if (f.parentFolderId && nodeMap.has(f.parentFolderId)) {
              nodeMap.get(f.parentFolderId)!.subFolders!.push(node);
            } else {
              rootFolders.push(node);
            }
          });
          return {
            departmentId: deptFolders[0]?.departmentId ?? deptName,
            departmentName: deptName,
            projectDepartmentId: deptFolders[0]?.projectDepartmentId,
            folders: rootFolders,
            rootFiles: deptDocs.filter((d) => !d.folderId),
          };
        });

    if (docDeptFilter === 'All') return source;
    return source.filter((d) => d.departmentName === docDeptFilter);
  }, [docDeptFilter, docDepartmentNames, documents, folders, projectTree]);

  const countFolderTreeStats = (
    folder: FolderWithFiles
  ): { folders: number; files: number } => {
    const subs = folder.subFolders ?? [];
    let folderCount = 1;
    let fileCount = folder.files?.length ?? 0;
    subs.forEach((sub) => {
      const subStats = countFolderTreeStats(sub);
      folderCount += subStats.folders;
      fileCount += subStats.files;
    });
    return { folders: folderCount, files: fileCount };
  };

  const renderFolderNode = (
    folder: FolderWithFiles,
    deptNode: ProjectDepartmentTreeResponse,
    depth = 0
  ): React.ReactNode => {
    const isExpanded = Boolean(expandedFolderIds[folder.folderId]);
    const files = folder.files ?? [];
    const subFolders = folder.subFolders ?? [];
    const stats = countFolderTreeStats(folder);
    const totalSubFolders = stats.folders - 1;

    return (
      <div
        key={folder.folderId}
        style={{
          borderBottom:
            depth === 0 ? '1px solid var(--border-color-light)' : undefined,
          borderTop:
            depth > 0 ? '1px solid var(--border-color-light)' : undefined,
        }}
      >
        <div
          onClick={() => toggleFolderExpand(folder.folderId)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            paddingLeft: 16 + depth * 20,
            cursor: 'pointer',
            backgroundColor: isExpanded ? 'var(--bg-soft)' : 'transparent',
            transition: 'background-color 0.15s ease',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              minWidth: 0,
            }}
          >
            {isExpanded ? (
              <ChevronDown size={15} color="var(--text-secondary)" />
            ) : (
              <ChevronRight size={15} color="var(--text-secondary)" />
            )}
            {isExpanded ? (
              <FolderOpen size={16} color="var(--color-primary)" />
            ) : (
              <Folder size={16} color="var(--color-primary)" />
            )}
            <span
              style={{
                fontWeight: 600,
                color: 'var(--text-heading)',
              }}
            >
              {folder.folderName}
            </span>
            {totalSubFolders > 0 && (
              <Tag style={{ borderRadius: 9999, margin: 0 }}>
                {totalSubFolders}{' '}
                {totalSubFolders === 1 ? 'subfolder' : 'subfolders'}
              </Tag>
            )}
            <Tag style={{ borderRadius: 9999, margin: 0 }}>
              {stats.files} {stats.files === 1 ? 'file' : 'files'}
            </Tag>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {canCreateFolders && (
              <Tooltip title="Create subfolder inside this folder">
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<FolderPlus size={12} />}
                  onClick={() =>
                    openFolderDrawer({
                      folderId: folder.folderId,
                      departmentId: deptNode.departmentId,
                    })
                  }
                >
                  Subfolder
                </CustomButton>
              </Tooltip>
            )}
            {(isAdmin || isDepartmentHead(deptNode.departmentId)) && (
              <Tooltip
                title={
                  stats.files === 0
                    ? 'Add documents before sending this folder'
                    : 'Send entire folder to client'
                }
              >
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<Mail size={12} />}
                  disabled={stats.files === 0}
                  onClick={() =>
                    setSendFolderTarget({
                      folderId: folder.folderId,
                      folderName: folder.folderName,
                      departmentName: deptNode.departmentName,
                      directFileCount: files.length,
                      totalFileCount: stats.files,
                      subfolderCount: totalSubFolders,
                    })
                  }
                >
                  Send folder
                </CustomButton>
              </Tooltip>
            )}
            {canUploadDoc && (isAdmin || deptNode.departmentId === activeDeptId) && (
              <CustomButton
                size="small"
                variant="default"
                icon={<UploadIcon size={12} />}
                onClick={() =>
                  openUploadDrawer(
                    folder.folderId,
                    deptNode.projectDepartmentId || userUploadablePd?.id
                  )
                }
              >
                Upload
              </CustomButton>
            )}
            {canDeleteFolders && (
              <Popconfirm
                title="Delete folder?"
                description={
                  totalSubFolders > 0
                    ? 'This will also delete all inbuilt subfolders inside it.'
                    : undefined
                }
                onConfirm={() => void handleDeleteFolder(folder.folderId)}
              >
                <CustomButton
                  size="small"
                  variant="ghost"
                  icon={<Trash2 size={13} />}
                />
              </Popconfirm>
            )}
          </div>
        </div>

        {isExpanded && (
          <div
            style={{
              borderTop: '1px solid var(--border-color-light)',
              backgroundColor: 'var(--bg-card)',
            }}
          >
            {subFolders.map((sub) => renderFolderNode(sub, deptNode, depth + 1))}

            {files.length > 0 && (
              <div style={{ paddingLeft: 24 + depth * 20 }}>
                <Table<ProjectDocumentsResponse>
                  rowKey="id"
                  columns={documentColumns}
                  dataSource={files}
                  size="small"
                  scroll={{ x: 'max-content' }}
                  pagination={false}
                />
              </div>
            )}

            {subFolders.length === 0 && files.length === 0 && (
              <div
                style={{
                  padding: '14px 16px',
                  paddingLeft: 40 + depth * 20,
                  fontSize: 'var(--font-size-xs)',
                  color: 'var(--text-secondary)',
                }}
              >
                No folders or files inside {folder.folderName} yet.
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <CustomButton
          variant="ghost"
          icon={<ArrowLeft size={15} />}
          onClick={() => router.push(ROUTES.PROJECTS.LIST)}
        >
          Back to projects
        </CustomButton>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <CustomButton
            variant="default"
            icon={<RefreshCw size={15} />}
            loading={loading}
            onClick={() => void loadProjectBundle()}
          >
            Refresh
          </CustomButton>
          {canCreateDoc && (
            <Tooltip
              title={
                !canUploadDoc && activeDeptName
                  ? `Uploads are currently active for ${activeDeptName} team members`
                  : undefined
              }
            >
              <span>
                <CustomButton
                  variant="default"
                  icon={<UploadIcon size={15} />}
                  disabled={!canUploadDoc}
                  onClick={() => openUploadDrawer()}
                >
                  Upload document
                </CustomButton>
              </span>
            </Tooltip>
          )}
          {canTransferProject && (
            <CustomButton
              variant="primary"
              icon={<ArrowRightLeft size={15} />}
              onClick={() => {
                handoverForm.resetFields();
                setHandoverDrawerOpen(true);
              }}
            >
              Transfer project
            </CustomButton>
          )}
        </div>
      </div>

      <Spin spinning={loading}>
        {project ? (
          <>
            <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Tag icon={<FolderKanban size={12} />} style={{ borderRadius: 9999, margin: 0 }}>
                      {activeDeptName ?? 'No department assigned'}
                    </Tag>
                    {activeDeptHeadName && (
                      <Tag
                        color="success"
                        icon={<UserCheck size={12} style={{ marginRight: 4 }} />}
                        style={{ borderRadius: 9999, margin: 0 }}
                      >
                        Head: {activeDeptHeadName}
                      </Tag>
                    )}
                  </div>
                  <h1 className={styles.projectTitle} style={{ marginTop: 8 }}>
                    {project.code ? `${project.code} · ` : ''}
                    {project.name}
                  </h1>
                  <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                    {project.client ? `${project.client} · ` : ''}
                    {project.description || 'No description provided.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: 'var(--text-secondary)',
                    fontSize: 'var(--font-size-sm)',
                  }}
                >
                  <Calendar size={15} />
                  <span>
                    {project.startDate || '—'} → {project.endDate || '—'}
                  </span>
                </div>
              </div>
            </Card>

            <Tabs
              defaultActiveKey="overview"
              items={[
                {
                  key: 'overview',
                  label: 'Overview & Department',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24} lg={12}>
                        <Card
                          className={styles.card}
                          styles={{ body: { padding: '16px 18px' } }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 12,
                            }}
                          >
                            <h3 style={{ margin: 0, fontWeight: 600 }}>
                              Active Department
                            </h3>
                            {canManageProjectStructure && (
                              <CustomButton
                                size="middle"
                                variant="default"
                                onClick={() => setDeptDrawerOpen(true)}
                              >
                                {activeProjectDept ? 'Assign another' : 'Assign department'}
                              </CustomButton>
                            )}
                          </div>

                          {activeDeptName ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                <Tag color="success" style={{ margin: 0 }}>
                                  {activeDeptName}
                                </Tag>
                                {activeDeptHeadName && (
                                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                                    Department Head: <strong>{activeDeptHeadName}</strong>
                                  </span>
                                )}
                              </div>
                              <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
                                {activeDeptDocs.length === 0
                                  ? 'No documents uploaded by this department yet.'
                                  : readyToTransfer
                                    ? `All ${activeDeptDocs.length} department documents approved — ready for transfer.`
                                    : `${activeDeptDocs.length - unapprovedActiveDocs.length}/${activeDeptDocs.length} documents approved (${unapprovedActiveDocs.length} remaining).`}
                              </div>
                              {projectDepts.length > 1 && (
                                <div style={{ marginTop: 4 }}>
                                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)', marginBottom: 4 }}>
                                    Project department history:
                                  </div>
                                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {projectDepts.map((pd) => (
                                      <Tag
                                        key={pd.id}
                                        color={pd.id === activeProjectDept?.id ? 'success' : 'default'}
                                        style={{ margin: 0 }}
                                      >
                                        {pd.departmentInfoResponse?.name || 'Department'}
                                      </Tag>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ) : (
                            <EmptyState
                              compact
                              icon={<Building2 size={18} strokeWidth={1.8} />}
                              title="No department assigned yet"
                              description="Assign a department to organize files, assign team members, and manage handovers."
                            />
                          )}
                        </Card>
                      </Col>

                      <Col xs={24} lg={12}>
                        <Card
                          className={styles.card}
                          styles={{ body: { padding: '16px 18px' } }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              marginBottom: 12,
                            }}
                          >
                            <h3 style={{ margin: 0, fontWeight: 600 }}>
                              <Users size={15} style={{ marginRight: 6 }} />
                              Assigned Employees ({assignedEmployees.length})
                            </h3>
                            {canManageTeam && (
                              <CustomButton
                                size="middle"
                                variant="primary"
                                icon={<UserPlus size={14} />}
                                disabled={!activeProjectDept}
                                onClick={() => setEmpDrawerOpen(true)}
                              >
                                Add employees
                              </CustomButton>
                            )}
                          </div>

                          {assignedEmployees.length === 0 ? (
                            <EmptyState
                              compact
                              icon={<Users size={18} strokeWidth={1.8} />}
                              title="No employees assigned"
                              description={
                                activeProjectDept
                                  ? 'Add department members to upload and collaborate on this project.'
                                  : 'Assign a department first, then add team members.'
                              }
                            />
                          ) : (
                            <div
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 8,
                              }}
                            >
                              {assignedEmployees.map((emp) => (
                                <div
                                  key={emp.id}
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: '8px 10px',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid var(--border-color-light)',
                                  }}
                                >
                                  <span>
                                    {emp.firstName} {emp.lastName}
                                  </span>
                                  {canManageTeam && (
                                    <Popconfirm
                                      title="Remove employee?"
                                      onConfirm={() =>
                                        void handleRemoveEmployee(emp.id)
                                      }
                                    >
                                      <CustomButton
                                        size="small"
                                        variant="ghost"
                                        icon={<Trash2 size={13} />}
                                      />
                                    </Popconfirm>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'documents',
                  label: `Documents (${documents.length})`,
                  children: (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 10,
                        }}
                      >
                        <Segmented
                          size="middle"
                          value={docDeptFilter}
                          onChange={(val) => {
                            setDocDeptFilter(String(val));
                            setActiveFolderId(null);
                          }}
                          options={[
                            {
                              label: `All departments (${documents.length})`,
                              value: 'All',
                            },
                            ...docDepartmentNames.map((dept) => ({
                              label: `${dept} (${documents.filter(
                                (d) =>
                                  (d.departmentName || 'Unassigned') === dept
                              ).length
                                })`,
                              value: dept,
                            })),
                          ]}
                        />

                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          {canCreateFolders && (
                            <CustomButton
                              size="middle"
                              variant="default"
                              icon={<FolderPlus size={14} />}
                              onClick={() => openFolderDrawer()}
                            >
                              New folder
                            </CustomButton>
                          )}
                          {canCreateDoc && (
                            <CustomButton
                              size="middle"
                              variant="primary"
                              icon={<UploadIcon size={14} />}
                              onClick={() => openUploadDrawer()}
                              disabled={!canUploadDoc}
                            >
                              Upload file
                            </CustomButton>
                          )}
                        </div>
                      </div>

                      {visibleDeptTree.length === 0 ? (
                        <Card className={styles.card}>
                          <EmptyState
                            icon={<FileText size={20} strokeWidth={1.8} />}
                            title="No folders or documents yet"
                            description="Create folders per department and upload project files to organize your work."
                          />
                        </Card>
                      ) : (
                        visibleDeptTree.map((deptNode) => {
                          const deptStats = deptNode.folders.reduce(
                            (acc, f) => {
                              const s = countFolderTreeStats(f);
                              return {
                                folders: acc.folders + s.folders,
                                files: acc.files + s.files,
                              };
                            },
                            {
                              folders: 0,
                              files: deptNode.rootFiles?.length ?? 0,
                            }
                          );
                          const totalDeptFolders = deptStats.folders;
                          const totalDeptFiles = deptStats.files;

                          return (
                            <Card
                              key={deptNode.departmentId || deptNode.departmentName}
                              className={styles.card}
                              styles={{ body: { padding: 0 } }}
                            >
                              {/* Department Header */}
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  padding: '12px 16px',
                                  borderBottom:
                                    '1px solid var(--border-color-light)',
                                  backgroundColor: 'var(--bg-table-header)',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    fontWeight: 600,
                                    color: 'var(--text-heading)',
                                  }}
                                >
                                  <Building2
                                    size={15}
                                    color="var(--color-primary)"
                                  />
                                  {deptNode.departmentName}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <Tag style={{ borderRadius: 9999, margin: 0 }}>
                                    {totalDeptFolders}{' '}
                                    {totalDeptFolders === 1
                                      ? 'folder'
                                      : 'folders'}{' '}
                                    · {totalDeptFiles}{' '}
                                    {totalDeptFiles === 1 ? 'file' : 'files'}
                                  </Tag>
                                </div>
                              </div>

                              {/* Expandable Folders Tree */}
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {deptNode.folders.map((folder) =>
                                  renderFolderNode(folder, deptNode, 0)
                                )}

                                {/* Root / Unfiled files in this department */}
                                {(deptNode.rootFiles?.length ?? 0) > 0 && (
                                  <Table<ProjectDocumentsResponse>
                                    rowKey="id"
                                    columns={documentColumns}
                                    dataSource={deptNode.rootFiles}
                                    size="small"
                                    scroll={{ x: 'max-content' }}
                                    pagination={false}
                                  />
                                )}

                                {deptNode.folders.length === 0 &&
                                  (deptNode.rootFiles?.length ?? 0) === 0 && (
                                    <div
                                      style={{
                                        padding: '16px',
                                        fontSize: 'var(--font-size-sm)',
                                        color: 'var(--text-secondary)',
                                      }}
                                    >
                                      No folders or files in {deptNode.departmentName} yet.
                                    </div>
                                  )}
                              </div>
                            </Card>
                          );
                        })
                      )}
                    </div>
                  ),
                },
                {
                  key: 'client-feedback',
                  label: `Client Feedback (${clientShares.length})`,
                  children: (
                    <Card className={styles.card} styles={{ body: { padding: 0 } }}>
                      {clientShares.length === 0 ? (
                        <div style={{ padding: 24 }}>
                          <EmptyState
                            icon={<MessageSquareQuote size={20} strokeWidth={1.8} />}
                            title="No documents shared with clients yet"
                            description="When a department head sends a document or folder to a client, the share link, acceptance status, and remarks appear here for the whole project team."
                          />
                        </div>
                      ) : (
                        <Table<ClientDocumentShareResponse>
                          rowKey="id"
                          dataSource={clientShares}
                          size="small"
                          scroll={{ x: 'max-content' }}
                          pagination={{ pageSize: 10 }}
                          expandable={{
                            rowExpandable: (s) =>
                              s.shareType === 'FOLDER' &&
                              Array.isArray(s.items) &&
                              s.items.length > 0,
                            expandedRowRender: (s) => (
                              <div style={{ padding: '4px 12px' }}>
                                <Table
                                  rowKey="documentId"
                                  dataSource={s.items ?? []}
                                  size="small"
                                  pagination={false}
                                  columns={[
                                    {
                                      title: 'Document in Folder',
                                      key: 'doc',
                                      render: (_, item) => (
                                        <div>
                                          <div style={{ fontWeight: 500 }}>
                                            {item.documentName}
                                          </div>
                                          <div
                                            style={{
                                              fontSize: 11,
                                              color: 'var(--text-secondary)',
                                            }}
                                          >
                                            {item.folderName
                                              ? `${item.folderName} · `
                                              : ''}
                                            {item.documentVersion || 'Rev A'}
                                          </div>
                                        </div>
                                      ),
                                    },
                                    {
                                      title: 'Status',
                                      dataIndex: 'status',
                                      key: 'status',
                                      render: (st: ClientShareStatus) => {
                                        const map: Record<
                                          ClientShareStatus,
                                          { label: string; color: string }
                                        > = {
                                          SENT: {
                                            label: 'Pending',
                                            color: 'processing',
                                          },
                                          ACCEPTED: {
                                            label: 'Accepted',
                                            color: 'success',
                                          },
                                          REMARKS_ADDED: {
                                            label: 'Remarks Added',
                                            color: 'warning',
                                          },
                                        };
                                        const m = map[st] ?? map.SENT;
                                        return (
                                          <Tag
                                            color={m.color}
                                            style={{
                                              borderRadius: 9999,
                                              margin: 0,
                                            }}
                                          >
                                            {m.label}
                                          </Tag>
                                        );
                                      },
                                    },
                                    {
                                      title: 'Client Remarks',
                                      dataIndex: 'clientRemarks',
                                      key: 'clientRemarks',
                                      render: (val?: string) =>
                                        val ? (
                                          <span style={{ whiteSpace: 'pre-wrap' }}>
                                            {val}
                                          </span>
                                        ) : (
                                          <span
                                            style={{
                                              color: 'var(--text-muted)',
                                            }}
                                          >
                                            —
                                          </span>
                                        ),
                                    },
                                    {
                                      title: 'Actions',
                                      key: 'actions',
                                      align: 'right',
                                      render: (_, item) => (
                                        <CustomButton
                                          size="small"
                                          variant={
                                            item.clientRemarks
                                              ? 'ai'
                                              : 'default'
                                          }
                                          icon={<Sparkles size={13} />}
                                          onClick={() =>
                                            setSelectedFileForAi({
                                              fileKey: item.documentId,
                                              fileName: item.documentName,
                                              dept:
                                                s.departmentName ||
                                                'Department',
                                              version:
                                                item.documentVersion || 'Rev A',
                                              documentUrl: item.documentUrl,
                                              lines: [
                                                `Document: ${item.documentName}`,
                                                `Folder: ${s.folderName || ''}`,
                                                `Client: ${s.clientName} (${s.clientEmail})`,
                                                item.clientRemarks
                                                  ? `Client Remarks: ${item.clientRemarks}`
                                                  : 'No client remarks yet.',
                                              ],
                                              clientRemarks: item.clientRemarks
                                                ? {
                                                    clientName: s.clientName,
                                                    clientOrganization:
                                                      s.clientOrganization,
                                                    clientEmail: s.clientEmail,
                                                    status: item.status,
                                                    remarks: item.clientRemarks,
                                                    respondedAt:
                                                      item.respondedAt,
                                                  }
                                                : undefined,
                                            })
                                          }
                                        >
                                          {item.clientRemarks
                                            ? 'AI for Remarks'
                                            : 'Open AI'}
                                        </CustomButton>
                                      ),
                                    },
                                  ]}
                                />
                              </div>
                            ),
                          }}
                          columns={[
                            {
                              title: 'Document / Folder',
                              key: 'documentName',
                              render: (_, s) => {
                                const isFolderShare = s.shareType === 'FOLDER';
                                const itemCount = s.items?.length ?? 0;
                                const accepted = (s.items ?? []).filter(
                                  (i) => i.status === 'ACCEPTED'
                                ).length;
                                const withRemarks = (s.items ?? []).filter(
                                  (i) => i.status === 'REMARKS_ADDED'
                                ).length;
                                return (
                                  <div>
                                    <div
                                      style={{
                                        fontWeight: 600,
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 6,
                                      }}
                                    >
                                      {isFolderShare ? (
                                        <Folder
                                          size={14}
                                          color="var(--color-primary)"
                                        />
                                      ) : (
                                        <FileText
                                          size={14}
                                          color="var(--color-primary)"
                                        />
                                      )}
                                      {isFolderShare
                                        ? s.folderName || s.documentName
                                        : s.documentName}
                                      {isFolderShare && (
                                        <Tag
                                          color="processing"
                                          style={{
                                            margin: 0,
                                            borderRadius: 9999,
                                            fontSize: 11,
                                          }}
                                        >
                                          Folder · {itemCount} docs
                                        </Tag>
                                      )}
                                    </div>
                                    <div
                                      style={{
                                        fontSize: 11,
                                        color: 'var(--text-secondary)',
                                      }}
                                    >
                                      {s.departmentName || 'Department'} ·{' '}
                                      {isFolderShare
                                        ? `${accepted} accepted · ${withRemarks} remarks`
                                        : s.documentVersion || 'Rev A'}
                                    </div>
                                  </div>
                                );
                              },
                            },
                            {
                              title: 'Client',
                              key: 'client',
                              render: (_, s) => (
                                <div>
                                  <div style={{ fontWeight: 500 }}>
                                    {s.clientName}
                                    {s.clientOrganization
                                      ? ` · ${s.clientOrganization}`
                                      : ''}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: 11,
                                      color: 'var(--text-secondary)',
                                    }}
                                  >
                                    {s.clientEmail}
                                  </div>
                                </div>
                              ),
                            },
                            {
                              title: 'Status',
                              dataIndex: 'status',
                              key: 'status',
                              render: (st: ClientShareStatus) => {
                                const map: Record<
                                  ClientShareStatus,
                                  { label: string; color: string }
                                > = {
                                  SENT: {
                                    label: 'Awaiting Client',
                                    color: 'processing',
                                  },
                                  ACCEPTED: {
                                    label: 'Accepted',
                                    color: 'success',
                                  },
                                  REMARKS_ADDED: {
                                    label: 'Remarks Added',
                                    color: 'warning',
                                  },
                                };
                                const m = map[st] ?? map.SENT;
                                return (
                                  <Tag
                                    color={m.color}
                                    style={{ borderRadius: 9999, margin: 0 }}
                                  >
                                    {m.label}
                                  </Tag>
                                );
                              },
                            },
                            {
                              title: 'Client Remarks',
                              dataIndex: 'clientRemarks',
                              key: 'clientRemarks',
                              width: 320,
                              render: (val?: string) =>
                                val ? (
                                  <span style={{ whiteSpace: 'pre-wrap' }}>
                                    {val}
                                  </span>
                                ) : (
                                  <span style={{ color: 'var(--text-muted)' }}>
                                    —
                                  </span>
                                ),
                            },
                            {
                              title: 'Sent / Responded',
                              key: 'dates',
                              render: (_, s) => (
                                <div style={{ fontSize: 12 }}>
                                  <div>
                                    Sent:{' '}
                                    {s.sentAt
                                      ? new Date(s.sentAt).toLocaleDateString()
                                      : '—'}
                                  </div>
                                  {s.respondedAt && (
                                    <div style={{ color: 'var(--text-secondary)' }}>
                                      Replied:{' '}
                                      {new Date(
                                        s.respondedAt
                                      ).toLocaleDateString()}
                                    </div>
                                  )}
                                </div>
                              ),
                            },
                            {
                              title: 'Actions',
                              key: 'actions',
                              align: 'right',
                              render: (_, s) => (
                                <div
                                  style={{
                                    display: 'inline-flex',
                                    gap: 4,
                                    alignItems: 'center',
                                  }}
                                >
                                  <Tooltip title="Copy public link">
                                    <CustomButton
                                      size="small"
                                      variant="ghost"
                                      icon={<Copy size={13} />}
                                      onClick={async () => {
                                        try {
                                          await navigator.clipboard.writeText(
                                            s.shareUrl
                                          );
                                          notify.success('Public link copied.');
                                        } catch {
                                          notify.warning(
                                            'Could not copy link.'
                                          );
                                        }
                                      }}
                                    />
                                  </Tooltip>
                                  <Tooltip title="Open public client page">
                                    <CustomButton
                                      size="small"
                                      variant="ghost"
                                      icon={<ExternalLink size={13} />}
                                      onClick={() =>
                                        window.open(s.shareUrl, '_blank')
                                      }
                                    />
                                  </Tooltip>
                                  {s.shareType !== 'FOLDER' && (
                                    <CustomButton
                                      size="small"
                                      variant={s.clientRemarks ? 'ai' : 'default'}
                                      icon={<Sparkles size={13} />}
                                      onClick={() =>
                                        setSelectedFileForAi({
                                          fileKey: s.documentId || s.id,
                                          fileName: s.documentName,
                                          dept: s.departmentName || 'Department',
                                          version: s.documentVersion || 'Rev A',
                                          documentUrl: s.documentUrl,
                                          lines: [
                                            `Document: ${s.documentName}`,
                                            `Client: ${s.clientName} (${s.clientEmail})`,
                                            s.clientRemarks
                                              ? `Client Remarks: ${s.clientRemarks}`
                                              : 'No client remarks yet.',
                                          ],
                                          clientRemarks: s.clientRemarks
                                            ? {
                                                clientName: s.clientName,
                                                clientOrganization:
                                                  s.clientOrganization,
                                                clientEmail: s.clientEmail,
                                                status: s.status,
                                                remarks: s.clientRemarks,
                                                respondedAt: s.respondedAt,
                                              }
                                            : undefined,
                                        })
                                      }
                                    >
                                      {s.clientRemarks
                                        ? 'AI for Remarks'
                                        : 'Open AI'}
                                    </CustomButton>
                                  )}
                                </div>
                              ),
                            },
                          ]}
                        />
                      )}
                    </Card>
                  ),
                },
                {
                  key: 'handovers',
                  label: `Handovers (${handovers.length})`,
                  children: (
                    <Card className={styles.card} styles={{ body: { padding: 0 } }}>
                      <Table<ProjectHandoverResponse>
                        rowKey="id"
                        columns={handoverColumns}
                        dataSource={handovers}
                        size="small"
                        pagination={false}
                      />
                    </Card>
                  ),
                },
                {
                  key: 'versions',
                  label: 'Version History',
                  children: (
                    <VersionHistoryTab
                      projectId={project?.id}
                      documents={documents}
                      projectDepartmentId={projectDept?.id}
                      onUploaded={loadProjectBundle}
                    />
                  ),
                },
              ]}
            />
          </>
        ) : (
          !loading && (
            <Card className={styles.card}>
              <EmptyState
                icon={<FolderKanban size={20} strokeWidth={1.8} />}
                title="Project not found"
                description="This project may have been deleted or moved."
              />
            </Card>
          )
        )}
      </Spin>

      {/* Assign Department Drawer */}
      <FloatingDrawer
        title="Assign department"
        open={deptDrawerOpen}
        onClose={() => setDeptDrawerOpen(false)}
        size={420}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setDeptDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => deptForm.submit()}
            >
              Assign
            </CustomButton>
          </div>
        }
      >
        <Form
          form={deptForm}
          layout="vertical"
          onFinish={(v) => void handleAssignDepartment(v)}
        >
          <Form.Item
            label="Department"
            name="departmentId"
            rules={[{ required: true, message: 'Select department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              onChange={() => deptForm.setFieldValue('employeeIds', [])}
              options={departments.map((d) => ({
                label: `${d.code} · ${d.departmentName}`,
                value: d.id,
              }))}
            />
          </Form.Item>
          <Form.Item label="Initial employees" name="employeeIds">
            <Select
              mode="multiple"
              optionFilterProp="label"
              options={allUsers
                .filter(
                  (u) =>
                    !selectedAssignDeptId ||
                    u.departmentResponse?.id === selectedAssignDeptId
                )
                .map((u) => ({
                  label: `${u.firstName} ${u.lastName}`,
                  value: u.id,
                }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Add Employees Drawer */}
      <FloatingDrawer
        title={`Assign employees${activeDeptName ? ` · ${activeDeptName}` : ''}`}
        open={empDrawerOpen}
        onClose={() => setEmpDrawerOpen(false)}
        size={400}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setEmpDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => empForm.submit()}
            >
              Assign
            </CustomButton>
          </div>
        }
      >
        <Form
          form={empForm}
          layout="vertical"
          onFinish={(v) => void handleAddEmployees(v)}
        >
          <Form.Item
            label="Employees"
            name="employeeIds"
            rules={[{ required: true, message: 'Select at least one employee' }]}
          >
            <Select
              mode="multiple"
              optionFilterProp="label"
              options={allUsers
                .filter(
                  (u) =>
                    !activeDeptId ||
                    u.departmentResponse?.id === activeDeptId ||
                    u.id === activeDeptHeadId
                )
                .map((u) => ({
                  label: `${u.firstName} ${u.lastName} (${u.email})`,
                  value: u.id,
                }))}
            />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Upload Document Drawer */}
      <FloatingDrawer
        title="Upload project document"
        open={uploadDrawerOpen}
        onClose={() => setUploadDrawerOpen(false)}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setUploadDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => uploadForm.submit()}
            >
              Upload
            </CustomButton>
          </div>
        }
      >
        <Form
          form={uploadForm}
          layout="vertical"
          onFinish={(v) => void handleUploadDocument(v)}
        >
          {projectDepts.length > 0 && (
            <Form.Item
              label="Department"
              name="projectDepartmentId"
              rules={[{ required: true, message: 'Select department' }]}
            >
              <Select
                placeholder="Select department"
                disabled={!isAdmin && Boolean(userUploadablePd)}
                options={(isAdmin
                  ? projectDepts
                  : userUploadablePd
                    ? [userUploadablePd]
                    : projectDepts
                ).map((pd) => ({
                  label: pd.departmentInfoResponse?.name || 'Department',
                  value: pd.id,
                }))}
              />
            </Form.Item>
          )}
          {folders.length > 0 && (
            <Form.Item label="Folder (optional)" name="folderId">
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Root (no folder)"
                options={folders
                  .filter(
                    (f) =>
                      isAdmin ||
                      !activeDeptId ||
                      f.departmentId === activeDeptId
                  )
                  .map((f) => ({
                    label: `${f.departmentName ? `${f.departmentName} / ` : ''}${folderPathMap.get(f.id) ?? f.folderName}`,
                    value: f.id,
                  }))}
              />
            </Form.Item>
          )}
          <Form.Item
            label="Document name"
            name="documentName"
            rules={[{ required: true, message: 'Enter document name' }]}
          >
            <Input placeholder="e.g. P&ID Main Line Rev A" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={2} placeholder="Optional notes..." />
          </Form.Item>
          <Form.Item label="File" required>
            <Upload
              maxCount={1}
              fileList={fileList}
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setFileList(next)}
            >
              <CustomButton icon={<UploadIcon size={14} />}>
                Select file
              </CustomButton>
            </Upload>
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* New Folder Drawer */}
      <FloatingDrawer
        title="Create department folder"
        open={folderDrawerOpen}
        onClose={() => setFolderDrawerOpen(false)}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setFolderDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => folderForm.submit()}
            >
              Create folder
            </CustomButton>
          </div>
        }
      >
        <Form
          form={folderForm}
          layout="vertical"
          onFinish={(v) => void handleCreateFolder(v)}
        >
          <Form.Item
            label="Department"
            name="departmentId"
            rules={[{ required: true, message: 'Select a department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select department"
              onChange={() => folderForm.setFieldValue('parentFolderId', undefined)}
              options={departments.map((d) => ({
                label: `${d.code} · ${d.departmentName}`,
                value: d.id,
              }))}
            />
          </Form.Item>
          <Form.Item
            label="Parent folder (optional)"
            name="parentFolderId"
            extra="Leave empty to create at department root, or select an existing folder (e.g. PDF Files) to nest inside it."
          >
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Department root (top-level folder)"
              options={folders
                .filter(
                  (f) => !selectedFolderDeptId || f.departmentId === selectedFolderDeptId
                )
                .map((f) => ({
                  label: folderPathMap.get(f.id) ?? f.folderName,
                  value: f.id,
                }))}
            />
          </Form.Item>
          <Form.Item
            label="Folder name"
            name="folderName"
            rules={[{ required: true, message: 'Enter folder name' }]}
          >
            <Input placeholder="e.g. PDF Files, P&ID Drawings, Datasheets" />
          </Form.Item>
          <Form.Item
            label="Inbuilt subfolders (optional)"
            extra="Create multiple subfolders inside this folder at once."
            style={{ marginBottom: 12 }}
          >
            <Form.List name="subFolders">
              {(fields, { add, remove }) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {fields.map(({ key, name, ...restField }) => (
                    <div
                      key={key}
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <Form.Item
                        {...restField}
                        name={name}
                        rules={[
                          {
                            validator: (_, val: string) =>
                              !val || val.trim().length > 0
                                ? Promise.resolve()
                                : Promise.reject(new Error('Enter subfolder name or remove row')),
                          },
                        ]}
                        style={{ flex: 1, marginBottom: 0 }}
                      >
                        <Input placeholder={`Subfolder ${name + 1} (e.g. Approved, Drafts)`} />
                      </Form.Item>
                      <CustomButton
                        size="small"
                        variant="ghost"
                        icon={<Trash2 size={14} />}
                        onClick={() => remove(name)}
                      />
                    </div>
                  ))}
                  <CustomButton
                    htmlType="button"
                    size="small"
                    variant="default"
                    icon={<Plus size={14} />}
                    onClick={() => add('')}
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Add inbuilt subfolder
                  </CustomButton>
                </div>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={2} placeholder="Optional folder notes..." />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Update Document Drawer (Uploader Only) */}
      <FloatingDrawer
        title="Update document"
        open={Boolean(editingDoc)}
        onClose={() => {
          setEditingDoc(null);
          setEditFileList([]);
        }}
        size={440}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => {
                setEditingDoc(null);
                setEditFileList([]);
              }}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              loading={submitting}
              onClick={() => editDocForm.submit()}
            >
              Save changes
            </CustomButton>
          </div>
        }
      >
        <Form
          form={editDocForm}
          layout="vertical"
          onFinish={(v) => void handleUpdateDocument(v)}
        >
          {folders.length > 0 && (
            <Form.Item label="Folder (optional)" name="folderId">
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Root (no folder)"
                options={folders
                  .filter(
                    (f) =>
                      !editingDoc?.departmentId ||
                      f.departmentId === editingDoc.departmentId
                  )
                  .map((f) => ({
                    label: folderPathMap.get(f.id) ?? f.folderName,
                    value: f.id,
                  }))}
              />
            </Form.Item>
          )}
          <Form.Item
            label="Document name"
            name="documentName"
            rules={[{ required: true, message: 'Enter document name' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={2} placeholder="Optional notes..." />
          </Form.Item>
          <Form.Item label="Replace file (optional)">
            <Upload
              maxCount={1}
              fileList={editFileList}
              beforeUpload={() => false}
              onChange={({ fileList: next }) => setEditFileList(next)}
            >
              <CustomButton icon={<UploadIcon size={14} />}>
                Select replacement file
              </CustomButton>
            </Upload>
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Request Changes Modal (Department Head) */}
      <Modal
        title={`Request changes · ${rejectTarget?.documentName ?? ''}`}
        open={Boolean(rejectTarget)}
        onCancel={() => {
          setRejectTarget(null);
          setRejectComments('');
        }}
        onOk={() => void handleConfirmRejectDoc()}
        okText="Send feedback"
        confirmLoading={submitting}
      >
        <Input.TextArea
          rows={4}
          value={rejectComments}
          onChange={(e) => setRejectComments(e.target.value)}
          placeholder="Explain what needs to be updated before approval..."
        />
      </Modal>

      {/* Transfer Project Drawer */}
      <FloatingDrawer
        title="Transfer project to department"
        open={handoverDrawerOpen}
        onClose={() => setHandoverDrawerOpen(false)}
        size={460}
        destroyOnHidden
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <CustomButton
              variant="default"
              onClick={() => setHandoverDrawerOpen(false)}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<ArrowRightLeft size={14} />}
              loading={submitting}
              disabled={!readyToTransfer}
              onClick={() => handoverForm.submit()}
            >
              Transfer project
            </CustomButton>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-color-light)',
              backgroundColor: 'var(--bg-soft)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-secondary)' }}>
              Transferring from:
            </span>
            <Tag color="processing" style={{ margin: 0 }}>
              {activeDeptName ?? 'Current department'}
            </Tag>
          </div>

          {activeDeptDocs.length === 0 ? (
            <Alert
              type="warning"
              showIcon
              title="No documents uploaded yet"
              description={`At least one document in ${activeDeptName ?? 'this department'} must be uploaded and approved before transferring.`}
            />
          ) : !readyToTransfer ? (
            <Alert
              type="warning"
              showIcon
              title="Pending approvals"
              description={`${unapprovedActiveDocs.length} of ${activeDeptDocs.length} documents in ${activeDeptName ?? 'this department'} are not yet approved by the department head.`}
            />
          ) : (
            <Alert
              type="success"
              showIcon
              title="Ready for transfer"
              description={`All ${activeDeptDocs.length} documents in ${activeDeptName ?? 'this department'} are approved.`}
            />
          )}
        </div>

        <Form
          form={handoverForm}
          layout="vertical"
          onFinish={(v) => void handleCreateHandover(v)}
        >
          <Form.Item
            label="Transfer to department"
            name="toDepartmentId"
            rules={[{ required: true, message: 'Select target department' }]}
          >
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select destination department"
              onChange={() => handoverForm.setFieldValue('toEmployeeIds', [])}
              options={departments
                .filter((d) => d.id !== activeDeptId)
                .map((d) => ({
                  label: `${d.code} · ${d.departmentName}${
                    d.departmentHeadName ? ` (Head: ${d.departmentHeadName})` : ''
                  }`,
                  value: d.id,
                }))}
            />
          </Form.Item>
          <Form.Item
            label="Assign target department employees (optional)"
            name="toEmployeeIds"
            extra="Selected employees (and the target department head) will be able to upload documents next."
          >
            <Select
              mode="multiple"
              allowClear
              optionFilterProp="label"
              placeholder="Select employees in destination department"
              options={allUsers
                .filter(
                  (u) =>
                    !selectedTransferDeptId ||
                    u.departmentResponse?.id === selectedTransferDeptId
                )
                .map((u) => ({
                  label: `${u.firstName} ${u.lastName} (${u.email})`,
                  value: u.id,
                }))}
            />
          </Form.Item>
          <Form.Item label="Handover remarks" name="remarks">
            <Input.TextArea rows={3} placeholder="Notes for the receiving department..." />
          </Form.Item>
        </Form>
      </FloatingDrawer>

      {/* Send to Client Drawer (Document or Folder) */}
      <SendToClientDrawer
        open={Boolean(sendClientTarget || sendFolderTarget)}
        document={sendClientTarget}
        folder={sendFolderTarget}
        onClose={() => {
          setSendClientTarget(null);
          setSendFolderTarget(null);
        }}
        onSent={() => {
          void loadProjectBundle();
        }}
      />

      {/* AI Split Drawer */}
      <FileAiSplitDrawer
        open={Boolean(selectedFileForAi)}
        file={selectedFileForAi}
        onClose={() => setSelectedFileForAi(null)}
      />
    </div>
  );
};

export default ProjectDetailPage;
