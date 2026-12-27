'use client';

import React, { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { authApi } from '@/features/auth/auth.api';
import { AppStore, makeStore } from './store';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    void storeRef.current?.dispatch(authApi.endpoints.refresh.initiate());
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
