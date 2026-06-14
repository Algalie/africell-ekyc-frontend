export type CameraType = 'personal' | 'idFront' | 'idBack';
export type CameraFacing = 'front' | 'back';
export type PhotoType = 'personal' | 'idFront' | 'idBack';

export interface SIMData {
  imsi: string;
  ndc: string;
  phoneNumber: string;
}

export interface PersonalInfo {
  firstName: string;
  middleName: string;
  lastName: string;
  fatherName: string;
  familyName: string;
  gender: string;
  dateOfBirth: string;
}

export interface IDInfo {
  idType: string;
  ninNumber: string;
  yearOfBirth: string;
  ninVerified: boolean;
}

export interface CustomerData extends SIMData, PersonalInfo, IDInfo {
  nationality: string;
  street: string;
  personalPhoto: string | null;
  idCardFront: string | null;
  idCardBack: string | null;
}

export interface NavItem {
  name: string;
  icon: string;
  key: string;
}

export interface ServiceItem {
  title: string;
  icon: string;
  route?: string;
  subtitle?: string;
}

export interface StatItem {
  value: string;
  label: string;
  icon: string;
  color: string;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
}