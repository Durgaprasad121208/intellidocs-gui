'use client';

import React, { useEffect } from 'react';
import { App } from 'antd';
import type { MessageInstance } from 'antd/es/message/interface';
import type { NotificationInstance } from 'antd/es/notification/interface';

let messageApi: MessageInstance | null = null;
let notificationApi: NotificationInstance | null = null;

export function setNotifyInstances(
  msg: MessageInstance,
  ntf: NotificationInstance
) {
  messageApi = msg;
  notificationApi = ntf;
}

export const NotificationProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const { message, notification } = App.useApp();

  useEffect(() => {
    setNotifyInstances(message, notification);
  }, [message, notification]);

  return React.createElement(React.Fragment, null, children);
};

export const notify = {
  success(content: string) {
    messageApi?.success(content);
  },
  error(content: string) {
    messageApi?.error(content);
  },
  warning(content: string) {
    messageApi?.warning(content);
  },
  info(content: string) {
    messageApi?.info(content);
  },
  notification() {
    return notificationApi;
  },
};
