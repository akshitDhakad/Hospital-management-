import { useState, useEffect } from 'react';

import { api } from 'src/services/api';

// ----------------------------------------------------------------------

export function useBranches() {
  const [branches, setBranches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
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
      setBranches(workspaceData.length > 0 ? workspaceData : [
        {
          id: 'default',
          name: 'Main Branch',
          logo: '/assets/icons/workspaces/logo-1.webp',
          plan: 'Active',
        },
      ]);
    } catch (err) {
      console.error('Failed to load branches:', err);
      // Fallback to default
      setBranches([
        {
          id: 'default',
          name: 'Main Branch',
          logo: '/assets/icons/workspaces/logo-1.webp',
          plan: 'Active',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return { branches, loading, refresh: loadBranches };
}
