import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';
import { useSettings } from 'src/contexts/settings-context';

// ----------------------------------------------------------------------

export function SystemSettings() {
  const { hospitalName: currentName, logo: currentLogo, refreshSettings } = useSettings();
  const [settings, setSettings] = useState({ hospitalName: currentName, logo: currentLogo || '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await api.getSystemSettings();
      setSettings({ hospitalName: data.hospitalName || '', logo: data.logo || '' });
    } catch (err: any) {
      setError(err.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSettings({ hospitalName: currentName, logo: currentLogo || '' });
  }, [currentName, currentLogo]);

  const handleSave = async () => {
    if (!settings.hospitalName.trim()) {
      setError('Hospital name is required');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await api.updateSystemSettings(settings);
      setSuccess(true);
      await refreshSettings(); // Refresh global settings
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings({ ...settings, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="rectangular" height={200} />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 3 }}>
        System Settings
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          Settings saved successfully!
        </Alert>
      )}

      <Card sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <TextField
            fullWidth
            required
            label="Hospital Name"
            value={settings.hospitalName}
            onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })}
          />

          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>
              Hospital Logo
            </Typography>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              style={{ marginBottom: 16 }}
            />
            {settings.logo && (
              <Box sx={{ mt: 2 }}>
                <img src={settings.logo} alt="Hospital Logo" style={{ maxWidth: 200, maxHeight: 100 }} />
              </Box>
            )}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
            <Button variant="outlined" onClick={loadSettings}>
              Reset
            </Button>
            <Button variant="contained" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}
