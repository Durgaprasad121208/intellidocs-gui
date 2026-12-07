'use client';

import React, { useState } from 'react';
import { Checkbox, Input, Modal } from 'antd';
import {
  Briefcase,
  Code2,
  CornerUpRight,
  Cpu,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import styles from './PromoteProjectModal.module.css';

interface PromoteDeptOption {
  code: string;
  name: string;
  subtitle: string;
  color: string;
  bg: string;
  icon: React.ReactNode;
}

const PROMOTE_DEPTS: PromoteDeptOption[] = [
  {
    code: 'PRC',
    name: 'Process Engineering',
    subtitle: 'Manager · Priya Nair · Already completed',
    color: '#3f6b2a',
    bg: 'rgba(63, 107, 42, 0.12)',
    icon: <FlaskConical size={15} strokeWidth={1.8} />,
  },
  {
    code: 'EIN',
    name: 'Electrical & Instrumentation',
    subtitle: 'Manager · Rahul Verma · Currently active',
    color: '#a15c07',
    bg: 'rgba(161, 92, 7, 0.12)',
    icon: <Zap size={15} strokeWidth={1.8} />,
  },
  {
    code: 'SWD',
    name: 'Software Development',
    subtitle: 'Manager · Vikram Rao',
    color: '#7c3aed',
    bg: 'rgba(124, 58, 237, 0.10)',
    icon: <Code2 size={15} strokeWidth={1.8} />,
  },
  {
    code: 'QDC',
    name: 'Quality & Document Control',
    subtitle: 'Manager · Ananya Iyer · Required before client',
    color: '#3f6b2a',
    bg: 'rgba(63, 107, 42, 0.12)',
    icon: <ShieldCheck size={15} strokeWidth={1.8} />,
  },
  {
    code: 'PMO',
    name: 'Project Delivery',
    subtitle: 'Manager · Nikhil Bansal',
    color: '#475467',
    bg: 'rgba(71, 84, 103, 0.12)',
    icon: <Briefcase size={15} strokeWidth={1.8} />,
  },
];

const SHARE_FILES = [
  {
    key: '1',
    name: 'KWTP-P2-FDS Functional Design Specification',
    version: 'v1.0',
    icon: <FileText size={14} strokeWidth={1.8} color="#3f6b2a" />,
  },
  {
    key: '2',
    name: 'KWTP_Filtration_PLC.zap18',
    version: 'v0.2',
    icon: <Cpu size={14} strokeWidth={1.8} color="#b42318" />,
  },
  {
    key: '3',
    name: 'KWTP-P2-IO-List.xlsx',
    version: 'v1.1',
    icon: <FileSpreadsheet size={14} strokeWidth={1.8} color="#157f3d" />,
  },
];

export interface PromoteProjectModalProps {
  open: boolean;
  projectCode: string;
  onClose: () => void;
  onPromote: (departments: string[], fileKeys: string[], note: string) => void;
}

export const PromoteProjectModal: React.FC<PromoteProjectModalProps> = ({
  open,
  projectCode,
  onClose,
  onPromote,
}) => {
  const [selectedDepts, setSelectedDepts] = useState<string[]>(['SWD', 'QDC']);
  const [selectedFiles, setSelectedFiles] = useState<string[]>(['1', '2', '3']);
  const [note, setNote] = useState(
    'FDS v1.0 and PLC base project are ready. SWD: please build the historian reports. QDC: review the FDS before it goes to the client.'
  );

  const toggleDept = (code: string) => {
    setSelectedDepts((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const toggleFile = (key: string) => {
    setSelectedFiles((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      centered
      width={560}
      destroyOnHidden
      styles={{
        body: {
          maxHeight: '65vh',
          overflowY: 'auto',
          paddingRight: 6,
        },
      }}
      title={
        <div className={styles.headerWrap}>
          <span className={styles.headerIcon}>
            <CornerUpRight size={17} strokeWidth={1.8} />
          </span>
          <div>
            <div className={styles.headerTitle}>
              Promote {projectCode} to other departments
            </div>
            <div className={styles.headerSub}>
              Pick one or more. Each manager gets a handoff to accept and assigns
              their own team.
            </div>
          </div>
        </div>
      }
      footer={
        <div className={styles.footerWrap}>
          <span className={styles.footerNote}>
            {selectedDepts.length}{' '}
            {selectedDepts.length === 1 ? 'department' : 'departments'} selected
            · managers are notified
          </span>
          <div className={styles.footerActions}>
            <CustomButton variant="default" onClick={onClose}>
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              disabled={selectedDepts.length === 0}
              icon={<CornerUpRight size={14} strokeWidth={1.8} />}
              onClick={() => {
                onPromote(selectedDepts, selectedFiles, note);
                onClose();
              }}
            >
              Promote to {selectedDepts.length}{' '}
              {selectedDepts.length === 1 ? 'department' : 'departments'}
            </CustomButton>
          </div>
        </div>
      }
    >
      <div className={styles.deptList}>
        {PROMOTE_DEPTS.map((dept) => {
          const checked = selectedDepts.includes(dept.code);
          return (
            <div
              key={dept.code}
              role="button"
              tabIndex={0}
              onClick={() => toggleDept(dept.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') toggleDept(dept.code);
              }}
              className={styles.deptOption}
              style={
                checked
                  ? {
                      borderColor: dept.color,
                      backgroundColor: `${dept.color}0a`,
                    }
                  : undefined
              }
            >
              <Checkbox checked={checked} />
              <span
                className={styles.deptIcon}
                style={{ backgroundColor: dept.bg, color: dept.color }}
              >
                {dept.icon}
              </span>
              <div>
                <div className={styles.deptName}>{dept.name}</div>
                <div className={styles.deptMeta}>{dept.subtitle}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.sectionLabel}>Files to share with them</div>
      <div className={styles.fileList}>
        {SHARE_FILES.map((file) => {
          const checked = selectedFiles.includes(file.key);
          return (
            <div
              key={file.key}
              role="button"
              tabIndex={0}
              onClick={() => toggleFile(file.key)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') toggleFile(file.key);
              }}
              className={styles.fileRow}
            >
              <div className={styles.fileLeft}>
                <Checkbox checked={checked} />
                {file.icon}
                <span className={styles.fileName}>{file.name}</span>
              </div>
              <span className={styles.fileVer}>{file.version}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.sectionLabel}>Handoff note</div>
      <Input.TextArea
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Add instructions for receiving department managers..."
      />
    </Modal>
  );
};

export default PromoteProjectModal;
