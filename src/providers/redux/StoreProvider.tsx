'use client';

import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/redux/store';
import { hydrateAuth } from '@/redux/slices/authSlice';

export const StoreProvider = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    store.dispatch(hydrateAuth());
  }, []);

  return <Provider store={store}>{children}</Provider>;
};

export default StoreProvider;
