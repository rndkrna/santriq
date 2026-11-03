import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WaliSantriProvider } from './contexts/WaliSantriContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { DialogProvider } from './contexts/DialogContext';
import { AppRoutes } from './routes/AppRoutes';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WaliSantriProvider>
          <NotificationProvider>
            <DialogProvider>
              <AppRoutes />
            </DialogProvider>
          </NotificationProvider>
        </WaliSantriProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;

