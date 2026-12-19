import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { theme } from './theme/theme';
import { AuthProvider } from './auth/AuthContext';
import { Analytics } from "@vercel/analytics/react";

import '@mantine/core/styles.css';
import './index.css';

import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider theme={theme}>
      <AuthProvider>
        <App />
        <Analytics />
      </AuthProvider>

    </MantineProvider>
  </React.StrictMode>,
);