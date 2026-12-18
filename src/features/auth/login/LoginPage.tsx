'use client';

import React, { useState } from 'react';
import { Form, Input } from 'antd';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  GitBranch,
  History,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CustomButton } from '@/components/ui';
import { authService } from '@/lib/api';
import { ROUTES } from '@/constants/routes';
import { notify } from '@/lib/utils/notification';
import { useAppDispatch } from '@/redux/hooks';
import { extractRoleFromToken, setCredentials } from '@/redux/slices/authSlice';
import { SUPER_ADMIN } from '@/lib/data/role';
import styles from './LoginPage.module.css';

interface LoginFormValues {
  email: string;
  password: string;
}

type ForgotStep = 'email' | 'otp' | 'reset';

export const LoginPage: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<LoginFormValues>();
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('email');
  const [resetEmail, setResetEmail] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const response = await authService.login({
        userName: values.email,
        password: values.password,
      });
      const authData = response?.data;
      dispatch(
        setCredentials({
          userId: authData?.userId ?? null,
          username: authData?.username ?? values.email,
          name: authData?.name ?? authData?.username ?? values.email,
          role:
            authData?.role ??
            extractRoleFromToken(authData?.accessToken) ??
            SUPER_ADMIN,
          roleId: authData?.roleId ?? null,
          companyId: authData?.companyId ?? null,
          departmentId: authData?.departmentId ?? null,
          departmentName: authData?.departmentName ?? null,
          permissions: authData?.permissions ?? [],
          headDepartmentIds: authData?.headDepartmentIds ?? [],
        })
      );
      notify.success('Signed in successfully');
      const roleKey = (
        authData?.role ??
        extractRoleFromToken(authData?.accessToken) ??
        ''
      ).toUpperCase();
      router.push(
        roleKey === 'EMPLOYEE' ? ROUTES.PROJECTS.LIST : ROUTES.SUPER_ADMIN.DASHBOARD
      );
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (values: { email: string }) => {
    setLoading(true);
    try {
      await authService.sendOtp(values.email);
      setResetEmail(values.email);
      setForgotStep('otp');
      notify.success(`6-digit OTP sent to ${values.email}`);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    if (otpValue.trim().length < 6) {
      notify.warning('Please enter the 6-digit OTP.');
      return;
    }
    setForgotStep('reset');
    notify.success('OTP verified.');
  };

  const handleResetPassword = async (values: {
    newPassword: string;
    confirmPassword: string;
  }) => {
    setLoading(true);
    try {
      await authService.forgetPassword(otpValue, {
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      notify.success('Password updated. Please sign in with your new password.');
      setMode('login');
      setForgotStep('email');
      setOtpValue('');
    } catch (err) {
      notify.error(
        err instanceof Error ? err.message : 'Failed to reset password'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* Left Dark-Green Showcase Panel */}
      <aside className={styles.leftPanel}>
        <div className={styles.brand}>
          <div className={styles.brandLogo}>
            <FileText size={18} strokeWidth={2} />
            <span className={styles.brandDot} />
          </div>
          <div>
            <div className={styles.brandTitle}>IntelliDocs</div>
            <div className={styles.brandSubtitle}>
              by Enggis · Engineering the future, inspire the now
            </div>
          </div>
        </div>

        {/* Orbital Department Network Graphic */}
        <div className={styles.diagramWrap} aria-hidden="true">
          <svg viewBox="0 0 420 310" className={styles.orbitSvg}>
            <defs>
              <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#a3c76a" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#1f2a1c" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle Glow & Orbit Rings */}
            <circle cx="210" cy="155" r="145" fill="url(#hubGlow)" />
            <circle
              cx="210"
              cy="155"
              r="112"
              fill="none"
              stroke="#34442f"
              strokeWidth="1.5"
              strokeDasharray="5 6"
            />
            <circle
              cx="210"
              cy="155"
              r="68"
              fill="none"
              stroke="#2d3a29"
              strokeWidth="1"
            />

            {/* Connecting Spokes (72 deg intervals around 210,155) */}
            <line x1="210" y1="155" x2="210" y2="43" stroke="#34442f" strokeWidth="1.2" strokeDasharray="3 4" />
            <line x1="210" y1="155" x2="316" y2="120" stroke="#34442f" strokeWidth="1.2" strokeDasharray="3 4" />
            <line x1="210" y1="155" x2="276" y2="246" stroke="#34442f" strokeWidth="1.2" strokeDasharray="3 4" />
            <line x1="210" y1="155" x2="144" y2="246" stroke="#34442f" strokeWidth="1.2" strokeDasharray="3 4" />
            <line x1="210" y1="155" x2="104" y2="120" stroke="#34442f" strokeWidth="1.2" strokeDasharray="3 4" />

            {/* Floating Document Mini-Cards on Orbit */}
            <g transform="translate(254, 62)">
              <rect x="0" y="0" width="22" height="26" rx="4" fill="#f7f4ec" stroke="#e5dfd0" />
              <line x1="5" y1="8" x2="17" y2="8" stroke="#3f6b2a" strokeWidth="2" />
              <line x1="5" y1="13" x2="15" y2="13" stroke="#8a9583" strokeWidth="1.5" />
              <line x1="5" y1="18" x2="13" y2="18" stroke="#8a9583" strokeWidth="1.5" />
            </g>
            <g transform="translate(108, 178)">
              <rect x="0" y="0" width="22" height="26" rx="4" fill="#f7f4ec" stroke="#e5dfd0" />
              <line x1="5" y1="8" x2="17" y2="8" stroke="#7c3aed" strokeWidth="2" />
              <line x1="5" y1="13" x2="15" y2="13" stroke="#8a9583" strokeWidth="1.5" />
              <line x1="5" y1="18" x2="13" y2="18" stroke="#8a9583" strokeWidth="1.5" />
            </g>
            <g transform="translate(292, 184)">
              <rect x="0" y="0" width="22" height="26" rx="4" fill="#f7f4ec" stroke="#e5dfd0" />
              <line x1="5" y1="8" x2="17" y2="8" stroke="#a15c07" strokeWidth="2" />
              <line x1="5" y1="13" x2="15" y2="13" stroke="#8a9583" strokeWidth="1.5" />
              <line x1="5" y1="18" x2="13" y2="18" stroke="#8a9583" strokeWidth="1.5" />
            </g>

            {/* Center Hub */}
            <circle cx="210" cy="155" r="40" fill="#f7f4ec" stroke="#a3c76a" strokeWidth="2" />
            <text
              x="210"
              y="151"
              textAnchor="middle"
              fill="#1b2318"
              fontSize="12"
              fontWeight="700"
            >
              INTELLIDOCS
            </text>
            <text
              x="210"
              y="167"
              textAnchor="middle"
              fill="#63695e"
              fontSize="9.5"
            >
              Rev A · B · C
            </text>

            {/* 5 Symmetrical Department Nodes */}
            <g>
              <circle cx="210" cy="43" r="24" fill="#263323" stroke="#3f6b2a" strokeWidth="2" />
              <text x="210" y="47" textAnchor="middle" fill="#d5dccf" fontSize="11" fontWeight="600">
                PRC
              </text>
            </g>
            <g>
              <circle cx="316" cy="120" r="24" fill="#263323" stroke="#a15c07" strokeWidth="2" />
              <text x="316" y="124" textAnchor="middle" fill="#d5dccf" fontSize="11" fontWeight="600">
                E&amp;I
              </text>
            </g>
            <g>
              <circle cx="276" cy="246" r="24" fill="#263323" stroke="#c84b31" strokeWidth="2" />
              <text x="276" y="250" textAnchor="middle" fill="#d5dccf" fontSize="11" fontWeight="600">
                AUT
              </text>
            </g>
            <g>
              <circle cx="144" cy="246" r="24" fill="#263323" stroke="#7c3aed" strokeWidth="2" />
              <text x="144" y="250" textAnchor="middle" fill="#d5dccf" fontSize="11" fontWeight="600">
                SWD
              </text>
            </g>
            <g>
              <circle cx="104" cy="120" r="24" fill="#263323" stroke="#a3c76a" strokeWidth="2" />
              <text x="104" y="124" textAnchor="middle" fill="#d5dccf" fontSize="11" fontWeight="600">
                QDC
              </text>
            </g>
          </svg>
        </div>

        <div>
          <h2 className={styles.heroTitle}>
            Every drawing, spec and PLC program, controlled across every
            department and every client revision.
          </h2>

          <div className={styles.featureGrid}>
            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <Sparkles size={13} strokeWidth={1.8} />
              </span>
              <div>
                <div className={styles.featureTitle}>AI Doc Studio</div>
                <div className={styles.featureDesc}>
                  Draft FDS, FAT, SAT and datasheets from a prompt
                </div>
              </div>
            </div>

            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <GitBranch size={13} strokeWidth={1.8} />
              </span>
              <div>
                <div className={styles.featureTitle}>Version &amp; revision control</div>
                <div className={styles.featureDesc}>
                  Every revision tracked from draft to approval
                </div>
              </div>
            </div>

            <div className={styles.featureItem}>
              <span className={styles.featureIcon}>
                <History size={13} strokeWidth={1.8} />
              </span>
              <div>
                <div className={styles.featureTitle}>Complete audit trail</div>
                <div className={styles.featureDesc}>
                  Who uploaded, changed or sent every file
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Sign-In Form Panel */}
      <main className={styles.rightPanel}>
        <div className={styles.formCard}>
          <div className={styles.mobileBrand}>
            <div className={styles.brandLogo}>
              <FileText size={17} strokeWidth={2} />
              <span className={styles.brandDot} />
            </div>
            <div>
              <div className={styles.brandTitle} style={{ color: 'var(--text-heading)' }}>
                IntelliDocs
              </div>
              <div className={styles.brandSubtitle}>by Enggis</div>
            </div>
          </div>

          {mode === 'login' ? (
            <>
              <div className={styles.secureBadge}>
                <ShieldCheck size={13} strokeWidth={2} />
                Secure workspace sign-in
              </div>

              <h1 className={styles.welcomeTitle}>Welcome back</h1>
              <p className={styles.welcomeSub}>
                Sign in to your organisation&apos;s IntelliDocs workspace.
              </p>

              <Form<LoginFormValues>
                form={form}
                layout="vertical"
                className={styles.loginForm}
                onFinish={handleSubmit}
              >
                <Form.Item
                  label="Work email"
                  name="email"
                  rules={[
                    { required: true, message: 'Enter work email' },
                    { type: 'email', message: 'Enter a valid email' },
                  ]}
                >
                  <Input
                    size="middle"
                    prefix={<Mail size={14} color="var(--text-secondary)" />}
                  />
                </Form.Item>

                <Form.Item
                  label={
                    <div className={styles.passwordHeader}>
                      <span>Password</span>
                      <button
                        type="button"
                        className={styles.forgotLink}
                        onClick={() => {
                          setMode('forgot');
                          setForgotStep('email');
                        }}
                      >
                        Forgot password?
                      </button>
                    </div>
                  }
                  name="password"
                  rules={[{ required: true, message: 'Enter password' }]}
                >
                  <Input.Password
                    size="middle"
                    prefix={<Lock size={14} color="var(--text-secondary)" />}
                  />
                </Form.Item>

                <CustomButton
                  variant="primary"
                  fullWidth
                  size="middle"
                  htmlType="submit"
                  loading={loading}
                  style={{ marginTop: 4 }}
                >
                  Sign in <ArrowRight size={14} />
                </CustomButton>
              </Form>
            </>
          ) : (
            <>
              <button
                type="button"
                className={styles.backToLogin}
                onClick={() => {
                  setMode('login');
                  setForgotStep('email');
                  setOtpValue('');
                }}
              >
                <ArrowLeft size={14} />
                Back to sign in
              </button>

              <div className={styles.secureBadge}>
                <ShieldCheck size={13} strokeWidth={2} />
                OTP password recovery
              </div>

              {forgotStep === 'email' && (
                <>
                  <h1 className={styles.welcomeTitle}>Forgot password</h1>
                  <p className={styles.welcomeSub}>
                    Enter your work email and we&apos;ll send a 6-digit verification code.
                  </p>
                  <Form
                    layout="vertical"
                    className={styles.loginForm}
                    initialValues={{ email: resetEmail }}
                    onFinish={handleSendOtp}
                  >
                    <Form.Item
                      label="Work email"
                      name="email"
                      rules={[
                        { required: true, message: 'Enter work email' },
                        { type: 'email', message: 'Enter a valid email' },
                      ]}
                    >
                      <Input
                        size="middle"
                        prefix={<Mail size={14} color="var(--text-secondary)" />}
                      />
                    </Form.Item>

                    <CustomButton
                      variant="primary"
                      fullWidth
                      size="middle"
                      htmlType="submit"
                      loading={loading}
                    >
                      Send OTP <ArrowRight size={14} />
                    </CustomButton>
                  </Form>
                </>
              )}

              {forgotStep === 'otp' && (
                <>
                  <h1 className={styles.welcomeTitle}>Enter OTP</h1>
                  <p className={styles.welcomeSub}>
                    Enter the 6-digit code sent to <strong>{resetEmail}</strong>.
                  </p>

                  <div className={styles.otpWrap}>
                    <Input.OTP
                      length={6}
                      value={otpValue}
                      onChange={setOtpValue}
                    />
                  </div>

                  <div className={styles.resendRow}>
                    <span>Didn&apos;t receive the code?</span>
                    <button
                      type="button"
                      className={styles.forgotLink}
                      onClick={() =>
                        notify.info(`Resent 6-digit OTP to ${resetEmail}.`)
                      }
                    >
                      Resend OTP
                    </button>
                  </div>

                  <CustomButton
                    variant="primary"
                    fullWidth
                    size="middle"
                    onClick={handleVerifyOtp}
                  >
                    Verify OTP <ArrowRight size={14} />
                  </CustomButton>
                </>
              )}

              {forgotStep === 'reset' && (
                <>
                  <h1 className={styles.welcomeTitle}>Set new password</h1>
                  <p className={styles.welcomeSub}>
                    Create a strong password for <strong>{resetEmail}</strong>.
                  </p>

                  <Form
                    layout="vertical"
                    className={styles.loginForm}
                    onFinish={handleResetPassword}
                  >
                    <Form.Item
                      label="New password"
                      name="newPassword"
                      rules={[
                        { required: true, message: 'Enter new password' },
                        { min: 8, message: 'At least 8 characters' },
                      ]}
                    >
                      <Input.Password
                        size="middle"
                        prefix={<Lock size={14} color="var(--text-secondary)" />}
                      />
                    </Form.Item>

                    <Form.Item
                      label="Confirm password"
                      name="confirmPassword"
                      dependencies={['newPassword']}
                      rules={[
                        { required: true, message: 'Confirm your password' },
                        ({ getFieldValue }) => ({
                          validator(_, value) {
                            if (!value || getFieldValue('newPassword') === value) {
                              return Promise.resolve();
                            }
                            return Promise.reject(new Error('Passwords do not match'));
                          },
                        }),
                      ]}
                    >
                      <Input.Password
                        size="middle"
                        prefix={<Lock size={14} color="var(--text-secondary)" />}
                      />
                    </Form.Item>

                    <CustomButton
                      variant="primary"
                      fullWidth
                      size="middle"
                      htmlType="submit"
                      loading={loading}
                      icon={<Check size={14} />}
                    >
                      Reset password
                    </CustomButton>
                  </Form>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
