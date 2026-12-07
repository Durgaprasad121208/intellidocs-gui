'use client';

import React from 'react';
import { Button, ButtonProps } from 'antd';
import styles from './CustomButton.module.css';

export type CustomButtonVariant =
  | 'primary'
  | 'default'
  | 'ai'
  | 'ai-outline'
  | 'danger'
  | 'ghost';

export interface CustomButtonProps extends Omit<ButtonProps, 'variant'> {
  variant?: CustomButtonVariant;
  fullWidth?: boolean;
}

const VARIANT_CLASS_MAP: Record<CustomButtonVariant, string> = {
  primary: styles.primary,
  default: styles.default,
  ai: styles.ai,
  'ai-outline': styles.aiOutline,
  danger: styles.danger,
  ghost: styles.ghost,
};

export const CustomButton: React.FC<CustomButtonProps> = ({
  variant = 'default',
  fullWidth = false,
  className = '',
  children,
  ...rest
}) => {
  const variantClass = VARIANT_CLASS_MAP[variant] ?? styles.default;
  const combinedClassName = [
    styles.button,
    variantClass,
    fullWidth ? styles.fullWidth : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Button
      type={variant === 'primary' ? 'primary' : 'default'}
      className={combinedClassName}
      {...rest}
    >
      {children}
    </Button>
  );
};

export default CustomButton;
