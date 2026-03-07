import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { api } from 'src/services/api';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

import { ProfileEditModal } from '../modals/profile-edit-modal';

// ----------------------------------------------------------------------

export function ProfileView() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCurrentUserProfile();
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
      console.error('Profile load error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = useCallback(async (data: any) => {
    if (!profile) return;
    try {
      await api.updateUserProfile(profile.id, data);
      await loadProfile();
      alert('Profile updated successfully');
    } catch (err: any) {
      throw new Error(err.message || 'Failed to update profile');
    }
  }, [profile]);

  if (loading) {
    return (
      <DashboardContent>
        <Container maxWidth="md">
          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Skeleton variant="circular" width={80} height={80} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width={200} height={32} />
                  <Skeleton variant="text" width={150} height={24} />
                </Box>
              </Box>
              <Divider />
              <Grid container spacing={3}>
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={i}>
                    <Skeleton variant="text" width="100%" height={40} />
                  </Grid>
                ))}
              </Grid>
            </Stack>
          </Card>
        </Container>
      </DashboardContent>
    );
  }

  if (error) {
    return (
      <DashboardContent>
        <Container maxWidth="md">
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        </Container>
      </DashboardContent>
    );
  }

  if (!profile) {
    return (
      <DashboardContent>
        <Container maxWidth="md">
          <Alert severity="info">No profile data available</Alert>
        </Container>
      </DashboardContent>
    );
  }

  const fullName = profile.staff
    ? `${profile.staff.firstName || ''} ${profile.staff.lastName || ''}`.trim() || profile.email
    : profile.email;

  return (
    <DashboardContent>
      <Container maxWidth="md">
        <Stack spacing={3}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4">My Profile</Typography>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:pen-bold" />}
              onClick={() => setEditModalOpen(true)}
            >
              Edit Profile
            </Button>
          </Box>

          <Card sx={{ p: 3 }}>
            <Stack spacing={3}>
              {/* Profile Header */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                <Avatar
                  src="/assets/images/avatar/avatar_1.jpg"
                  alt={fullName}
                  sx={{ width: 80, height: 80, fontSize: 32 }}
                >
                  {fullName.charAt(0).toUpperCase()}
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5">{fullName}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {profile.email}
                  </Typography>
                  {profile.role && (
                    <Typography variant="caption" color="primary" sx={{ mt: 0.5, display: 'block' }}>
                      {profile.role.name} ({profile.role.code})
                    </Typography>
                  )}
                </Box>
              </Box>

              <Divider />

              {/* Personal Information */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Personal Information
                </Typography>
                <Grid container spacing={3}>
                  {profile.staff && (
                    <>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          First Name
                        </Typography>
                        <Typography variant="body1">{profile.staff.firstName || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Last Name
                        </Typography>
                        <Typography variant="body1">{profile.staff.lastName || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Employee ID
                        </Typography>
                        <Typography variant="body1">{profile.staff.employeeId || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Mobile
                        </Typography>
                        <Typography variant="body1">{profile.staff.mobile || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Date of Birth
                        </Typography>
                        <Typography variant="body1">
                          {profile.staff.dateOfBirth
                            ? new Date(profile.staff.dateOfBirth).toLocaleDateString()
                            : '-'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Gender
                        </Typography>
                        <Typography variant="body1">{profile.staff.gender || '-'}</Typography>
                      </Grid>
                      {profile.staff.department && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <Typography variant="body2" color="text.secondary">
                            Department
                          </Typography>
                          <Typography variant="body1">{profile.staff.department.name || '-'}</Typography>
                        </Grid>
                      )}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Designation
                        </Typography>
                        <Typography variant="body1">{profile.staff.designation || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Qualification
                        </Typography>
                        <Typography variant="body1">{profile.staff.qualification || '-'}</Typography>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Shift
                        </Typography>
                        <Typography variant="body1">{profile.staff.shift || '-'}</Typography>
                      </Grid>
                    </>
                  )}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">{profile.email}</Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Typography variant="body1" color={profile.isActive ? 'success.main' : 'error.main'}>
                      {profile.isActive ? 'Active' : 'Inactive'}
                    </Typography>
                  </Grid>
                  {profile.staff?.address && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="body2" color="text.secondary">
                        Address
                      </Typography>
                      <Typography variant="body1">{profile.staff.address}</Typography>
                    </Grid>
                  )}
                </Grid>
              </Box>

              <Divider />

              {/* Account Information */}
              <Box>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  Account Information
                </Typography>
                <Grid container spacing={3}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      User ID
                    </Typography>
                    <Typography variant="body1">{profile.id}</Typography>
                  </Grid>
                  {profile.role && (
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Typography variant="body2" color="text.secondary">
                        Role
                      </Typography>
                      <Typography variant="body1">{profile.role.name}</Typography>
                    </Grid>
                  )}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Created At
                    </Typography>
                    <Typography variant="body1">
                      {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '-'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Last Login
                    </Typography>
                    <Typography variant="body1">
                      {profile.lastLogin ? new Date(profile.lastLogin).toLocaleString() : 'Never'}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          </Card>
        </Stack>

        <ProfileEditModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          onSubmit={handleUpdate}
          profile={profile}
        />
      </Container>
    </DashboardContent>
  );
}
