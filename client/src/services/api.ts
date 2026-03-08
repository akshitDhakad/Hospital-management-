const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

// ----------------------------------------------------------------------

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Send session cookie with every request
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      if (body?.message) message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return response.json();
}

// ----------------------------------------------------------------------

export const api = {
  // Teams
  getTeams: () => request<{ teams: any[] }>('/teams'),
  getTeam: (id: string) => request<{ team: any }>(`/teams/${id}`),
  createTeam: (data: any) => request<{ team: any }>('/teams', { method: 'POST', body: JSON.stringify(data) }),
  updateTeam: (id: string, data: any) => request<{ team: any }>(`/teams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTeam: (id: string) => request(`/teams/${id}`, { method: 'DELETE' }),
  addTeamMember: (teamId: string, userId: string, role: string) =>
    request(`/teams/${teamId}/members`, { method: 'POST', body: JSON.stringify({ userId, role }) }),
  removeTeamMember: (teamId: string, memberId: string) =>
    request(`/teams/${teamId}/members/${memberId}`, { method: 'DELETE' }),

  // Projects
  getProjects: (teamId?: string) => request<{ projects: any[] }>(teamId ? `/teams/${teamId}/projects` : '/projects'),
  getProject: (id: string) => request<{ project: any }>(`/projects/${id}`),
  createProject: (data: any) => request<{ project: any }>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id: string, data: any) => request<{ project: any }>(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id: string) => request(`/projects/${id}`, { method: 'DELETE' }),
  addProjectMember: (projectId: string, userId: string, role: string) =>
    request(`/projects/${projectId}/members`, { method: 'POST', body: JSON.stringify({ userId, role }) }),

  // Tasks
  getTasks: (projectId: string) => request<{ tasks: any[] }>(`/projects/${projectId}/tasks`),
  createTask: (projectId: string, data: any) =>
    request<{ task: any }>(`/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (projectId: string, taskId: string, data: any) =>
    request<{ task: any }>(`/projects/${projectId}/tasks/${taskId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTask: (projectId: string, taskId: string) =>
    request(`/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' }),

  // Chats (legacy – use Chat rooms below for real-time)
  getChats: () => request<{ chats: any[] }>('/chats'),
  getChat: (id: string) => request<{ chat: any }>(`/chats/${id}`),
  createPrivateChat: (userId: string) => request<{ chat: any }>('/chats/private', { method: 'POST', body: JSON.stringify({ userId }) }),
  createProjectChat: (projectId: string) =>
    request<{ chat: any }>('/chats/project', { method: 'POST', body: JSON.stringify({ projectId }) }),

  // Notifications
  getNotifications: () => request<{ notifications: any[] }>('/notifications'),
  markNotificationAsRead: (id: string) => request(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsAsRead: () => request('/notifications/read-all', { method: 'PUT' }),

  // Global search (patients, staff, OPD, IPD)
  globalSearch: (q: string, limit?: number) => {
    const params = new URLSearchParams();
    params.set('q', q);
    if (limit) params.set('limit', limit.toString());
    return request<{
      patients: { id: string; uhid: string; firstName: string; lastName: string; mobile: string }[];
      staff: { id: string; employeeId: string; firstName: string; lastName: string; designation?: string }[];
      opdRecords: { id: string; tokenNumber: number; patientName: string; consultationDate: string }[];
      ipdAdmissions: { id: string; admissionNumber: string; patientName: string; status: string }[];
    }>(`/search?${params.toString()}`);
  },

  // Dashboard & Reports
  getStatistics: (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return request<{
      period: { startDate: string; endDate: string };
      opdCount: number;
      ipdCount: number;
      patientCount: number;
      totalRevenue: number;
    }>(`/reports/statistics?${params.toString()}`);
  },
  getDailyCollection: (date?: string) => {
    const params = new URLSearchParams();
    if (date) params.append('date', date);
    return request<{
      date: string;
      opd: { count: number; total: number; payments: any[] };
      ipd: { count: number; total: number; payments: any[] };
      grandTotal: number;
    }>(`/reports/daily-collection?${params.toString()}`);
  },
  getPatients: (page = 1, limit = 1, search?: string) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (search) params.append('search', search);
    return request<{ data: any[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/patients?${params.toString()}`,
    );
  },
  getOPDRecords: (page = 1, limit = 1, filters?: { date?: string }) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (filters?.date) params.append('date', filters.date);
    return request<{ data: any[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/opd?${params.toString()}`,
    );
  },
  getIPDRecords: (page = 1, limit = 10, filters?: { status?: string }) => {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    if (filters?.status) params.append('status', filters.status);
    return request<{ data: any[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/ipd?${params.toString()}`,
    );
  },
  getBeds: (filters?: { isOccupied?: boolean }) => {
    const params = new URLSearchParams();
    if (filters?.isOccupied !== undefined) params.append('isOccupied', filters.isOccupied.toString());
    return request<any[]>(`/beds?${params.toString()}`);
  },
  getLabTests: () => request<any[]>('/laboratory/tests'),
  getStaff: () => request<any[]>('/staff'),
  getDoctors: () => request<any[]>('/staff/doctors/list'),
  getPendingBills: () =>
    // Get OPD and IPD bills with status PENDING or PARTIAL
    // Since there's no direct endpoint, we'll need to get all bills and filter
    // For now, we'll use a workaround by checking statistics
    Promise.resolve({ count: 0 }), // Placeholder - will be calculated from billing data

  // Patients CRUD
  createPatient: (data: any) =>
    request<{ id: string; uhid: string }>('/patients', { method: 'POST', body: JSON.stringify(data) }),
  updatePatient: (id: string, data: any) =>
    request<{ id: string }>(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getPatient: (id: string) => request<any>(`/patients/${id}`),
  deletePatient: (id: string) => request(`/patients/${id}`, { method: 'DELETE' }).catch(() => ({})), // May not exist

  // OPD CRUD
  createOPDRecord: (data: { patientId: string; doctorId: string; [key: string]: any }) =>
    request<any>('/opd', { method: 'POST', body: JSON.stringify(data) }),
  getOPDRecord: (id: string) => request<any>(`/opd/${id}`),
  updateOPDRecord: (id: string, data: any) =>
    request<any>(`/opd/${id}`, { method: 'PUT', body: JSON.stringify(data) }).catch(() => ({})), // May not exist
  deleteOPDRecord: (id: string) => request(`/opd/${id}`, { method: 'DELETE' }).catch(() => ({})), // May not exist
  addPrescription: (opdRecordId: string, prescriptionData: any) =>
    request<any>(`/opd/${opdRecordId}/prescription`, { method: 'POST', body: JSON.stringify(prescriptionData) }),

  // Emergency CRUD
  getEmergencyRequests: (page = 1, limit = 10, filters?: { status?: string; priority?: string; patientId?: string }) => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (filters?.status) params.set('status', filters.status);
    if (filters?.priority) params.set('priority', filters.priority);
    if (filters?.patientId) params.set('patientId', filters.patientId);
    return request<{ data: any[]; meta: { total: number; page: number; limit: number; totalPages: number } }>(
      `/emergency?${params.toString()}`
    );
  },
  createEmergencyRequest: (data: { patientId: string; doctorId?: string; chiefComplaint?: string; priority?: string; status?: string; notes?: string }) =>
    request<any>('/emergency', { method: 'POST', body: JSON.stringify(data) }),
  getEmergencyRequest: (id: string) => request<any>(`/emergency/${id}`),
  updateEmergencyRequest: (id: string, data: Record<string, unknown>) =>
    request<any>(`/emergency/${id}`, { method: 'PUT', body: JSON.stringify(data) }).catch(() => ({})),
  deleteEmergencyRequest: (id: string) => request(`/emergency/${id}`, { method: 'DELETE' }).catch(() => ({})),

  // Chat (real-time messaging)
  getChatUsers: () => request<{ id: string; email: string; name: string }[]>('/chat/users').catch(() => []),
  getChatRooms: () => request<any[]>('/chat/rooms').catch(() => []),
  getOrCreateDirectRoom: (otherUserId: string) =>
    request<any>(`/chat/rooms/direct/${otherUserId}`),
  createGroupRoom: (name: string, memberIds: string[]) =>
    request<any>('/chat/rooms/group', { method: 'POST', body: JSON.stringify({ name, memberIds }) }),
  getChatRoom: (roomId: string) => request<any>(`/chat/rooms/${roomId}`),
  getChatMessages: (roomId: string, limit?: number, before?: string) => {
    const params = new URLSearchParams();
    if (limit) params.set('limit', String(limit));
    if (before) params.set('before', before);
    return request<any[]>(`/chat/rooms/${roomId}/messages?${params.toString()}`);
  },
  markChatRoomRead: (roomId: string) =>
    request(`/chat/rooms/${roomId}/read`, { method: 'POST' }).catch(() => ({})),
  uploadChatFile: async (file: File): Promise<{ url: string; fileName: string; fileSize: number }> => {
    const formData = new FormData();
    formData.append('file', file);
    const url = `${API_BASE_URL.replace(/\/$/, '')}/chat/upload`;
    const res = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.message || res.statusText || 'Upload failed');
    }
    const data = await res.json();
    const base = API_BASE_URL.replace(/\/api\/?$/, '') || 'http://localhost:3001';
    return {
      url: data.url?.startsWith('http') ? data.url : `${base}${data.url}`,
      fileName: data.fileName ?? file.name,
      fileSize: data.fileSize ?? file.size,
    };
  },

  // IPD CRUD
  createIPDAdmission: (data: { patientId: string; [key: string]: any }) =>
    request<any>('/ipd', { method: 'POST', body: JSON.stringify(data) }),
  getIPDAdmission: (id: string) => request<any>(`/ipd/${id}`),
  updateIPDAdmission: (id: string, data: any) =>
    request<any>(`/ipd/${id}`, { method: 'PUT', body: JSON.stringify(data) }).catch(() => ({})), // May not exist
  deleteIPDAdmission: (id: string) => request(`/ipd/${id}`, { method: 'DELETE' }).catch(() => ({})), // May not exist
  allocateBed: (ipdId: string, bedId: string) =>
    request<any>(`/ipd/${ipdId}/bed`, { method: 'POST', body: JSON.stringify({ bedId }) }),
  addProgressNote: (ipdId: string, doctorId: string, data: any) =>
    request<any>(`/ipd/${ipdId}/progress`, { method: 'POST', body: JSON.stringify({ doctorId, ...data }) }),

  // Billing CRUD
  createOPDBill: (data: { opdRecordId: string; items: any[]; discount?: number; taxRate?: number }) =>
    request<any>('/billing/opd', { method: 'POST', body: JSON.stringify(data) }),
  createIPDBill: (data: { ipdAdmissionId: string; items: any[]; discount?: number; taxRate?: number }) =>
    request<any>('/billing/ipd', { method: 'POST', body: JSON.stringify(data) }),
  processPayment: (data: { billId: string; type: 'OPD' | 'IPD'; [key: string]: any }) =>
    request<any>('/billing/payment', { method: 'POST', body: JSON.stringify(data) }),

  // Laboratory CRUD
  getLabRequests: () => request<any[]>('/laboratory/requests').catch(() => []), // May need to be implemented
  createLabTestRequest: (data: { patientId: string; testId: string; requestedBy: string }) =>
    request<any>('/laboratory/requests', { method: 'POST', body: JSON.stringify(data) }),
  collectSample: (requestId: string) =>
    request<any>(`/laboratory/requests/${requestId}/collect`, { method: 'POST' }),
  enterTestResult: (requestId: string, data: any) =>
    request<any>(`/laboratory/requests/${requestId}/result`, { method: 'POST', body: JSON.stringify(data) }),

  // Auth (session cookie)
  getSessionUser: () => request<any>('/auth/me'),
  login: (email: string, password: string) =>
    request<{ user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // User Profile
  getCurrentUserProfile: () => request<any>('/users/me'),
  updateUserProfile: (id: string, data: any) =>
    request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Admin - Users Management
  getAllUsers: (page?: number, limit?: number, roleCode?: string) => {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    if (roleCode) params.append('roleCode', roleCode);
    return request<any>(`/admin/users?${params.toString()}`).catch(() => ({ data: [], meta: { total: 0 } }));
  },
  toggleUserStatus: (userId: string, isActive: boolean) =>
    request<any>(`/admin/users/${userId}/status`, { method: 'PATCH', body: JSON.stringify({ isActive }) }),

  // Admin - Branches
  getBranches: () => request<any[]>('/admin/branches').catch(() => []),
  createBranch: (data: any) => request<any>('/admin/branches', { method: 'POST', body: JSON.stringify(data) }),
  updateBranch: (id: string, data: any) =>
    request<any>(`/admin/branches/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBranch: (id: string) => request(`/admin/branches/${id}`, { method: 'DELETE' }),

  // Admin - System Settings
  getSystemSettings: () => request<any>('/admin/settings').catch(() => ({ hospitalName: '', logo: '' })),
  getPublicSettings: () => request<any>('/settings').catch(() => ({ hospitalName: 'Hospital Management System', logo: '' })),
  updateSystemSettings: (data: { hospitalName?: string; logo?: string }) =>
    request<any>('/admin/settings', { method: 'PUT', body: JSON.stringify(data) }),

  // Enhanced Billing - Patient Bills
  getPatientBills: (patientId: string) => request<any[]>(`/billing/patient/${patientId}`).catch(() => []),
  generateBillPDF: (billId: string) =>
    fetch(`${API_BASE_URL}/billing/${billId}/pdf`, { credentials: 'include' })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `bill-${billId}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }),

  // Patient Reports - XML Export
  exportPatientReportXML: (patientId: string) =>
    fetch(`${API_BASE_URL}/patients/${patientId}/report/xml`, { credentials: 'include' })
      .then((res) => res.blob())
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `patient-report-${patientId}.xml`;
        a.click();
        window.URL.revokeObjectURL(url);
      }),
};

