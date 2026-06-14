const COMPUTER_IP = '192.168.1.11';
const PORT = '7117';
const BASE_URL = `http://${COMPUTER_IP}:${PORT}/api`;

console.log('API Base URL:', BASE_URL);

const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  console.log(`API Call: ${options.method || 'GET'} ${url}`);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  try {
    const response = await fetch(url, { ...options, headers });
    const text = await response.text();
    console.log(`Response [${response.status}]:`, text.substring(0, 200));

    let data;
    try { data = JSON.parse(text); } 
    catch { return { success: false, message: text || 'Server error' }; }

    if (!response.ok) return { success: false, message: data.message || data.title || 'Request failed' };
    return data;
  } catch (error: any) {
    console.error(`API Error [${endpoint}]:`, error.message);
    return { success: false, message: error.message || 'Connection failed' };
  }
};

// ============================================
// AUTH APIs
// ============================================
export const loginApi = (username: string, password: string, mpin: string) =>
  apiCall('/auth/login', { method: 'POST', body: JSON.stringify({ username: username.trim(), password, mpin: mpin.trim() }) });

export const sendOtpApi = (username: string, userType: string = 'agent') =>
  apiCall('/auth/send-otp', { method: 'POST', body: JSON.stringify({ username: username.trim(), userType, otpType: 'login' }) });

export const sendPasswordResetOtpApi = (username: string, userType: string = 'agent') =>
  apiCall('/auth/send-otp', { method: 'POST', body: JSON.stringify({ username: username.trim(), userType, otpType: 'password_reset' }) });

export const verifyOtpLoginApi = (username: string, userType: string, otpCode: string) =>
  apiCall('/auth/verify-otp-login', { method: 'POST', body: JSON.stringify({ username, userType, otpCode, otpType: 'login' }) });

export const verifyOtpApi = (username: string, userType: string, otpCode: string, otpType: string) =>
  apiCall('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ username, userType, otpCode, otpType }) });

export const resetPasswordApi = (username: string, userType: string, otpCode: string, newPassword: string) =>
  apiCall('/auth/reset-password', { method: 'POST', body: JSON.stringify({ username, userType, otpCode, newPassword }) });

export const resetMpinApi = (username: string, userType: string, otpCode: string, newMpin: string) =>
  apiCall('/auth/reset-mpin', { method: 'POST', body: JSON.stringify({ username, userType, otpCode, newMpin }) });

// ============================================
// DASHBOARD APIs
// ============================================
export const getDashboardStatsApi = (userId: number, userType: string = 'agent') =>
  apiCall(`/dashboard/stats?userId=${userId}&userType=${userType}`);

export const getNotificationsApi = (userId: number, userType: string = 'agent') =>
  apiCall(`/dashboard/notifications?userId=${userId}&userType=${userType}`);

export const markNotificationReadApi = (notificationId: number) =>
  apiCall(`/dashboard/notifications/${notificationId}/read`, { method: 'PUT' });

export const triggerSyncApi = () =>
  apiCall('/dashboard/sync', { method: 'POST' });

// ============================================
// REGISTRATION APIs
// ============================================
export const newRegistrationApi = (registrationData: any) =>
  apiCall('/registration/new', { method: 'POST', body: JSON.stringify(registrationData) });

export const reRegistrationApi = (registrationData: any) =>
  apiCall('/registration/re-register', { method: 'POST', body: JSON.stringify(registrationData) });

export const offlineRegistrationApi = (registrationData: any) =>
  apiCall('/registration/offline', { method: 'POST', body: JSON.stringify(registrationData) });

export const simChangeApi = (simChangeData: any) =>
  apiCall('/registration/sim-change', { method: 'POST', body: JSON.stringify(simChangeData) });

export const chooseNumberApi = (chooseNumberData: any) =>
  apiCall('/registration/choose-number', { method: 'POST', body: JSON.stringify(chooseNumberData) });

export const searchRegistrationsApi = (query: string) =>
  apiCall(`/registration/search?query=${encodeURIComponent(query)}`);

// ============================================
// QUERY APIs
// ============================================
export const querySimApi = (number: string) =>
  apiCall(`/query/sim?number=${number}`);

export const queryCustomerApi = (number: string) =>
  apiCall(`/query/customer?number=${number}`);

export const checkNinApi = (ninNumber: string) =>
  apiCall('/query/check-nin', { method: 'POST', body: JSON.stringify({ ninNumber }) });

export const checkNumberAvailabilityApi = (number: string) =>
  apiCall('/query/check-availability', { method: 'POST', body: JSON.stringify({ number }) });

export const checkImsiApi = (imsi: string) =>
  apiCall(`/query/check-imsi?imsi=${imsi}`);

export const checkAllNdcApi = (number: string) =>
  apiCall(`/query/check-all-ndc?number=${number}`);

export const queryMsisdnApi = (number: string) =>
  apiCall(`/query/msisdn?number=${number}`);