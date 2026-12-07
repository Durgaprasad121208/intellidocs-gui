'use client';

import React, { useMemo, useState } from 'react';
import { Card, Col, Row, Table, Tabs, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowLeft,
  ArrowRightLeft,
  Calendar,
  Check,
  Code2,
  Compass,
  Cpu,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Gauge,
  MoreHorizontal,
  Pencil,
  Send,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CustomButton } from '@/components/ui';
import { notify } from '@/lib/utils/notification';
import { INITIAL_PROJECTS } from './data/projectsData';
import {
  DOCUMENT_VERSION_HISTORIES,
  PROJECT_DETAIL_STAGES,
  PROJECT_FILES_DATA,
  PROJECT_RECENT_ACTIVITY,
  PROJECT_TEAM_MEMBERS,
  ProjectActivityItem,
  ProjectFileRow,
} from './data/projectDetailData';
import { PromoteProjectModal } from './components/PromoteProjectModal';
import { VersionHistoryTab } from './components/VersionHistoryTab';
import {
  FileAiSplitDrawer,
  SplitDrawerFileTarget,
} from './components/FileAiSplitDrawer';
import styles from './ProjectDetailPage.module.css';

const FILE_ICON_MAP: Record<
  ProjectFileRow['fileType'],
  { icon: React.ReactNode; bg: string; color: string }
> = {
  pdf: {
    icon: <FileText size={14} strokeWidth={1.8} />,
    bg: 'rgba(180, 35, 24, 0.10)',
    color: '#b42318',
  },
  doc: {
    icon: <FileText size={14} strokeWidth={1.8} />,
    bg: 'rgba(63, 107, 42, 0.12)',
    color: '#3f6b2a',
  },
  sheet: {
    icon: <FileSpreadsheet size={14} strokeWidth={1.8} />,
    bg: 'rgba(21, 127, 61, 0.12)',
    color: '#157f3d',
  },
  plc: {
    icon: <Cpu size={14} strokeWidth={1.8} />,
    bg: 'rgba(180, 35, 24, 0.10)',
    color: '#b42318',
  },
  cad: {
    icon: <Compass size={14} strokeWidth={1.8} />,
    bg: 'rgba(161, 92, 7, 0.12)',
    color: '#a15c07',
  },
};

const ACTIVITY_ICON_MAP: Record<ProjectActivityItem['iconName'], React.ReactNode> = {
  upload: <Upload size={12} strokeWidth={1.8} />,
  users: <Users size={12} strokeWidth={1.8} />,
  check: <Check size={12} strokeWidth={2} />,
  code: <Code2 size={12} strokeWidth={1.8} />,
  edit: <Pencil size={12} strokeWidth={1.8} />,
  send: <Send size={12} strokeWidth={1.8} />,
};

export interface ProjectDetailPageProps {
  projectCode: string;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectCode,
}) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [promoteOpen, setPromoteOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<SplitDrawerFileTarget | null>(
    null
  );

  const openFileWithAi = (record: ProjectFileRow) => {
    const history = DOCUMENT_VERSION_HISTORIES.find(
      (d) => d.fileKey === record.key
    );
    setSelectedFile({
      fileKey: record.key,
      fileName: record.name,
      dept: record.dept,
      version: record.version,
      lines: history?.versions[0]?.lines ?? [
        `${record.name} (${record.version})`,
        `Department: ${record.dept}`,
        `Metadata: ${record.meta}`,
      ],
    });
  };

  const project = useMemo(() => {
    const decoded = decodeURIComponent(projectCode);
    return (
      INITIAL_PROJECTS.find(
        (p) => p.code.toLowerCase() === decoded.toLowerCase()
      ) ?? INITIAL_PROJECTS[1]
    );
  }, [projectCode]);

  const fileColumns: ColumnsType<ProjectFileRow> = [
    {
      title: 'Name',
      key: 'name',
      render: (_, record) => {
        const meta = FILE_ICON_MAP[record.fileType];
        return (
          <div className={styles.fileCell}>
            <span
              className={styles.fileIcon}
              style={{ backgroundColor: meta.bg, color: meta.color }}
            >
              {meta.icon}
            </span>
            <div>
              <div className={styles.fileName}>{record.name}</div>
              <div className={styles.fileMeta}>{record.meta}</div>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Dept',
      dataIndex: 'dept',
      key: 'dept',
      render: (dept: string) => <Tag className={styles.deptTag}>{dept}</Tag>,
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version',
      render: (ver: string) => <Tag style={{ borderRadius: 9999 }}>{ver}</Tag>,
    },
    {
      title: 'Last change',
      key: 'lastChange',
      render: (_, record) => (
        <div className={styles.authorCell}>
          <span
            className={styles.authorAvatar}
            style={{ backgroundColor: record.authorColor }}
          >
            {record.authorInitials}
          </span>
          <span>{record.lastChange}</span>
        </div>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'clientStatus',
      key: 'clientStatus',
      render: (status: string) =>
        status === '—' ? (
          <span style={{ color: 'var(--text-secondary)' }}>—</span>
        ) : (
          <Tag color="success" style={{ borderRadius: 9999 }}>
            {status}
          </Tag>
        ),
    },
  ];

  const filesTableBlock = (
    <section className={styles.tableSection}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Files</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CustomButton
            size="small"
            variant="ai-outline"
            icon={<Sparkles size={14} strokeWidth={1.8} />}
            onClick={() => router.push('/ai-studio')}
          >
            Create with AI
          </CustomButton>
          <CustomButton
            size="small"
            variant="primary"
            icon={<Upload size={14} strokeWidth={1.8} />}
            onClick={() => notify.info('Upload file dialog ready.')}
          >
            Upload
          </CustomButton>
        </div>
      </div>

      <Table<ProjectFileRow>
        columns={fileColumns}
        dataSource={PROJECT_FILES_DATA}
        pagination={false}
        size="small"
        scroll={{ x: 'max-content' }}
        className={styles.filesTable}
        onRow={(record) => ({
          onClick: () => openFileWithAi(record),
          style: { cursor: 'pointer' },
        })}
      />
    </section>
  );

  const overviewContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* KPI Row */}
      <Row gutter={[14, 14]}>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '12px 14px' } }}>
            <div className={styles.kpiTop}>
              <div>
                <div className={styles.kpiLabel}>Progress</div>
                <div className={styles.kpiValue}>{project.progress}%</div>
              </div>
              <span
                className={styles.kpiIconBox}
                style={{ backgroundColor: 'rgba(63, 107, 42, 0.12)', color: '#3f6b2a' }}
              >
                <Gauge size={16} strokeWidth={1.8} />
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '12px 14px' } }}>
            <div className={styles.kpiTop}>
              <div>
                <div className={styles.kpiLabel}>Files</div>
                <div className={styles.kpiValue}>24</div>
              </div>
              <span
                className={styles.kpiIconBox}
                style={{ backgroundColor: 'rgba(124, 58, 237, 0.10)', color: '#7c3aed' }}
              >
                <FileText size={16} strokeWidth={1.8} />
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '12px 14px' } }}>
            <div className={styles.kpiTop}>
              <div>
                <div className={styles.kpiLabel}>Open client revisions</div>
                <div className={styles.kpiValue}>1</div>
              </div>
              <span
                className={styles.kpiIconBox}
                style={{ backgroundColor: 'rgba(161, 92, 7, 0.12)', color: '#a15c07' }}
              >
                <Send size={16} strokeWidth={1.8} />
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <Card className={styles.card} styles={{ body: { padding: '12px 14px' } }}>
            <div className={styles.kpiTop}>
              <div>
                <div className={styles.kpiLabel}>Days to due date</div>
                <div className={styles.kpiValue}>40</div>
              </div>
              <span
                className={styles.kpiIconBox}
                style={{ backgroundColor: 'rgba(124, 58, 237, 0.10)', color: '#7c3aed' }}
              >
                <Calendar size={16} strokeWidth={1.8} />
              </span>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Main Split */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          {filesTableBlock}
        </Col>

        <Col xs={24} lg={8}>
          <div className={styles.rightStack}>
            <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
              <div className={styles.sectionHeader} style={{ marginBottom: 12 }}>
                <h2 className={styles.sectionTitle}>Recent activity</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('activity')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: 'var(--font-size-xs)',
                    cursor: 'pointer',
                  }}
                >
                  Full log
                </button>
              </div>

              <div className={styles.activityList}>
                {PROJECT_RECENT_ACTIVITY.map((act) => (
                  <div key={act.id} className={styles.activityItem}>
                    <span className={styles.activityIcon}>
                      {ACTIVITY_ICON_MAP[act.iconName]}
                    </span>
                    <div>
                      <div className={styles.activityText}>{act.text}</div>
                      <div className={styles.activitySub}>{act.subtext}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
              <div className={styles.sectionHeader} style={{ marginBottom: 12 }}>
                <h2 className={styles.sectionTitle}>Team</h2>
                <CustomButton
                  size="small"
                  variant="default"
                  icon={<UserPlus size={13} strokeWidth={1.8} />}
                  onClick={() => notify.info('Assign team dialog ready.')}
                >
                  Assign
                </CustomButton>
              </div>

              <div className={styles.teamList}>
                {PROJECT_TEAM_MEMBERS.map((member) => (
                  <div key={member.id} className={styles.teamRow}>
                    <div className={styles.teamLeft}>
                      <span
                        className={styles.teamAvatar}
                        style={{ backgroundColor: member.color }}
                      >
                        {member.initials}
                      </span>
                      <div>
                        <div className={styles.teamName}>{member.name}</div>
                        <div className={styles.teamRole}>{member.role}</div>
                      </div>
                    </div>
                    <Tag className={styles.deptTag}>{member.dept}</Tag>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );

  const tabItems = [
    { key: 'overview', label: 'Overview', children: overviewContent },
    { key: 'files', label: 'Files · 24', children: filesTableBlock },
    {
      key: 'versions',
      label: 'Version history',
      children: <VersionHistoryTab />,
    },
    {
      key: 'ai',
      label: 'AI Doc Studio',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '20px' } }}>
          <h3 className={styles.sectionTitle} style={{ marginBottom: 6 }}>
            AI Doc Studio for {project.code}
          </h3>
          <p className={styles.projectMeta}>
            Generate FDS, FAT, SAT, and Control Philosophy drafts from project P&amp;IDs and I/O lists.
          </p>
          <CustomButton
            variant="ai"
            icon={<Sparkles size={15} strokeWidth={1.8} />}
            onClick={() => router.push('/ai-studio')}
          >
            Open in AI Doc Studio
          </CustomButton>
        </Card>
      ),
    },
    {
      key: 'team',
      label: `Team · ${PROJECT_TEAM_MEMBERS.length}`,
      children: (
        <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
          <div className={styles.teamList}>
            {PROJECT_TEAM_MEMBERS.map((member) => (
              <div key={member.id} className={styles.teamRow}>
                <div className={styles.teamLeft}>
                  <span
                    className={styles.teamAvatar}
                    style={{ backgroundColor: member.color }}
                  >
                    {member.initials}
                  </span>
                  <div>
                    <div className={styles.teamName}>{member.name}</div>
                    <div className={styles.teamRole}>{member.role}</div>
                  </div>
                </div>
                <Tag className={styles.deptTag}>{member.dept}</Tag>
              </div>
            ))}
          </div>
        </Card>
      ),
    },
    {
      key: 'activity',
      label: 'Activity log',
      children: (
        <Card className={styles.card} styles={{ body: { padding: '16px 18px' } }}>
          <div className={styles.activityList}>
            {PROJECT_RECENT_ACTIVITY.map((act) => (
              <div key={act.id} className={styles.activityItem}>
                <span className={styles.activityIcon}>
                  {ACTIVITY_ICON_MAP[act.iconName]}
                </span>
                <div>
                  <div className={styles.activityText}>{act.text}</div>
                  <div className={styles.activitySub}>{act.subtext}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <button
        type="button"
        onClick={() => router.push('/projects')}
        className={styles.backLink}
      >
        <ArrowLeft size={14} strokeWidth={1.8} />
        Back to Projects
      </button>

      {/* Top Project Summary Card */}
      <Card className={styles.card} styles={{ body: { padding: '18px 20px' } }}>
        <div className={styles.summaryTop}>
          <div className={styles.summaryLeft}>
            <span className={styles.projectIconBox}>
              <FolderKanban size={20} strokeWidth={1.8} />
            </span>
            <div>
              <div className={styles.badgeRow}>
                <span className={styles.projectCode}>{project.code}</span>
                <Tag color="success" style={{ borderRadius: 9999, margin: 0 }}>
                  • {project.stage}
                </Tag>
                <Tag color="purple" style={{ borderRadius: 9999, margin: 0 }}>
                  {project.priority} priority
                </Tag>
              </div>

              <h1 className={styles.projectTitle}>{project.title}</h1>
              <p className={styles.projectMeta}>
                Client · {project.client} · Company · {project.company} · Due{' '}
                {project.dueDate}
              </p>

              <div className={styles.tagRow}>
                <Tag className={styles.specTag}>Water</Tag>
                <Tag className={styles.specTag}>Siemens S7-1500</Tag>
                <Tag className={styles.specTag}>WinCC Unified</Tag>
                <Tag className={styles.specTag}>120 MLD</Tag>
              </div>
            </div>
          </div>

          <div className={styles.summaryActions}>
            <CustomButton
              variant="default"
              icon={<Upload size={14} strokeWidth={1.8} />}
              onClick={() => notify.info('Upload file dialog ready.')}
            >
              Upload
            </CustomButton>
            <CustomButton
              variant="default"
              icon={<UserPlus size={14} strokeWidth={1.8} />}
              onClick={() => notify.info('Assign users dialog ready.')}
            >
              Assign users
            </CustomButton>
            <CustomButton
              variant="primary"
              icon={<ArrowRightLeft size={14} strokeWidth={1.8} />}
              onClick={() => setPromoteOpen(true)}
            >
              Promote to departments
            </CustomButton>
            <CustomButton
              variant="default"
              aria-label="More project actions"
              icon={<MoreHorizontal size={15} strokeWidth={1.8} />}
            />
          </div>
        </div>

        {/* 4-Step Department Journey */}
        <div className={styles.journeyStrip}>
          {PROJECT_DETAIL_STAGES.map((stage) => (
            <div key={stage.name} className={styles.stageItem}>
              <span
                className={`${styles.stageDot} ${
                  stage.status === 'pending' ? styles.stageDotPending : ''
                }`}
                style={
                  stage.status !== 'pending'
                    ? { backgroundColor: stage.color }
                    : undefined
                }
              >
                {stage.status === 'done' && <Check size={13} strokeWidth={2.5} />}
              </span>
              <div>
                <div className={styles.stageNameRow}>
                  <span className={styles.stageName}>{stage.name}</span>
                  {stage.badge && (
                    <Tag
                      color="warning"
                      style={{ borderRadius: 9999, margin: 0, fontSize: 10 }}
                    >
                      {stage.badge}
                    </Tag>
                  )}
                </div>
                <div className={styles.stageSub}>{stage.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={tabItems}
      />

      {/* Promote Modal */}
      <PromoteProjectModal
        open={promoteOpen}
        projectCode={project.code}
        onClose={() => setPromoteOpen(false)}
        onPromote={(depts, files) =>
          notify.success(
            `Promoted ${project.code} to ${depts.join(', ')} with ${files.length} shared files.`
          )
        }
      />

      {/* Split Document + AI Floating Drawer */}
      <FileAiSplitDrawer
        open={Boolean(selectedFile)}
        file={selectedFile}
        onClose={() => setSelectedFile(null)}
      />
    </div>
  );
};

export default ProjectDetailPage;
