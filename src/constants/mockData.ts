export const MOCK_CUSTOMER_DATA = {
  firstName: 'John',
  middleName: '',
  lastName: 'Doe',
  fatherName: 'James',
  familyName: 'Doe',
  gender: 'Male',
  dateOfBirth: '15/06/1990',
  nationality: 'Sierra Leonean',
  street: '23 Freetown Road',
  idType: 'National ID',
  ninNumber: '123456789',
  yearOfBirth: '1990',
  imsi: '19534688',
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Registration Successful',
    message: 'SIM registration for 232XXXXXXXX completed',
    time: '5m ago',
  },
  {
    id: 2,
    title: 'Sync Required',
    message: '8 records pending synchronization',
    time: '1h ago',
  },
  {
    id: 3,
    title: 'New Update Available',
    message: 'App version 1.0.1 is available',
    time: '3h ago',
  },
];

export const MOCK_STATS = [
  { value: '12', label: 'Today Registrations', icon: 'person-add-outline', color: '#4CAF50' },
  { value: '8', label: 'Pending Sync', icon: 'sync-outline', color: '#FF9800' },
  { value: '16', label: 'Offline Records', icon: 'cloud-offline-outline', color: '#2196F3' },
  { value: '98%', label: 'Success Rate', icon: 'checkmark-circle-outline', color: '#a01775' },
];