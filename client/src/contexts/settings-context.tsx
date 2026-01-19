import { useState, useEffect, useContext, createContext, type ReactNode } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

type SettingsContextType = {
  hospitalName: string;
  logo: string | null;
  loading: boolean;
  refreshSettings: () => Promise<void>;
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

// ----------------------------------------------------------------------

type SettingsProviderProps = {
  children: ReactNode;
};

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [hospitalName, setHospitalName] = useState<string>('Hospital Management System');
  const [logo, setLogo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const settings = await api.getSystemSettings();
      setHospitalName(settings.hospitalName || 'Hospital Management System');
      setLogo(settings.logo || null);
    } catch (error) {
      console.error('Failed to load settings:', error);
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        hospitalName,
        logo,
        loading,
        refreshSettings: loadSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
