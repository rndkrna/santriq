import React, { createContext, useContext, useState, useEffect } from 'react';
import { Santri } from '../types/database.types';
import { santriService } from '../services/santriService';
import { useAuth } from './AuthContext';

interface WaliSantriContextType {
  santriList: Santri[];
  selectedSantri: Santri | null;
  setSelectedSantri: (santri: Santri) => void;
  isLoading: boolean;
  refreshSantriList: () => Promise<void>;
}

const WaliSantriContext = createContext<WaliSantriContextType | undefined>(undefined);

export const WaliSantriProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [santriList, setSantriList] = useState<Santri[]>([]);
  const [selectedSantri, setSelectedSantri] = useState<Santri | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchSantriList = async () => {
    if (!user) {
      setSantriList([]);
      setSelectedSantri(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await santriService.getSantriByWaliId(user.id);
      setSantriList(data);
      if (data.length > 0) {
        // Keep selected if exists, otherwise default to first
        setSelectedSantri((prev) => {
          if (prev) {
            const found = data.find((s) => s.id === prev.id);
            if (found) return found;
          }
          return data[0];
        });
      } else {
        setSelectedSantri(null);
      }
    } catch (e) {
      console.error('Failed to load wali santri:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSantriList();
  }, [user]);

  return (
    <WaliSantriContext.Provider
      value={{
        santriList,
        selectedSantri,
        setSelectedSantri,
        isLoading,
        refreshSantriList: fetchSantriList,
      }}
    >
      {children}
    </WaliSantriContext.Provider>
  );
};

export const useWaliSantri = () => {
  const context = useContext(WaliSantriContext);
  if (!context) {
    throw new Error('useWaliSantri must be used within a WaliSantriProvider');
  }
  return context;
};

