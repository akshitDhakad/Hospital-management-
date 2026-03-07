import { useState, useEffect, useCallback } from 'react';

import { api } from 'src/services/api';
import { useAuth } from 'src/contexts/auth-context';

const DEFAULT_WORKSPACE = [
  { id: 'default', name: 'Main Branch', logo: '/assets/icons/workspaces/logo-1.webp', plan: 'Active' as const },
];

// ----------------------------------------------------------------------

export function useBranches() {
  const { isSuperAdmin } = useAuth();
  const [branches, setBranches] = useState<any[]>(DEFAULT_WORKSPACE);
  const [loading, setLoading] = useState(true);

  const loadBranches = useCallback(async () => {
    if (!isSuperAdmin) {
      setBranches(DEFAULT_WORKSPACE);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getBranches();
      // Transform branches to workspace format
      const workspaceData = data.map((branch: any) => ({
        id: branch.id,
        name: branch.name,
        logo: '/assets/icons/workspaces/logo-1.webp', // Default logo, can be updated
        plan: branch.isActive ? 'Active' : 'Inactive',
      }));
      setBranches(workspaceData.length > 0 ? workspaceData : DEFAULT_WORKSPACE);
    } catch {
      setBranches(DEFAULT_WORKSPACE);
    } finally {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  return { branches, loading, refresh: loadBranches };
}
