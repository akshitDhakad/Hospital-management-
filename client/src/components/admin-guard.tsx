import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from 'src/contexts/auth-context';

// ----------------------------------------------------------------------

type AdminGuardProps = {
  children: React.ReactNode;
};

export function AdminGuard({ children }: AdminGuardProps) {
  const { isAuthenticated, isSuperAdmin, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      navigate('/sign-in', { replace: true });
    } else if (!isSuperAdmin) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isSuperAdmin, isLoading, navigate]);

  if (isLoading || !isAuthenticated || !isSuperAdmin) {
    return null;
  }

  return <>{children}</>;
}
