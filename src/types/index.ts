export type UserRole = 'GrabCar' | 'GrabFood';
export type Location = 'Klang Valley' | 'Outside Klang Valley' | 'Sabah & Sarawak';
export type AccountStatus = 'new' | 'reactivation';
export type LicenseType = 'full' | 'p' | 'none';
export type PSVStatus = 'pending' | 'booked' | 'valid';
export type CarStatus = 'own' | 'rental';
export type InsuranceStatus = 'pending' | 'valid' | 'expired';
export type OverallStatus = 'pending' | 'acquired_in_bolt' | 'duplicate' | 'error' | 'completed';
export type AdminRole = 'boss' | 'it_tech' | 'admin';
export type LeaveType = 'vacation' | 'mc' | 'resignation';
export type LeaveStatus = 'pending' | 'approved' | 'denied';

export interface RegistrationData {
  role: UserRole | null;
  location: Location | null;
  accountStatus: AccountStatus | null;
  hasBluIC: boolean | null;
  licenseType: LicenseType | null;
  hasCriminalRecord: boolean | null;
  hasPSV: boolean | null;
  psvStatus?: PSVStatus;
  psvDate?: string;
  psvLocation?: string;
  hasCar: boolean | null;
  carModel?: string;
  carYear?: string;
  carStatus?: CarStatus;
  carRentalType?: string;
  carRentalDate?: string;
  hasMotorcycle: boolean | null;
  fullName: string;
  icNumber: string;
  email: string;
  mobileNumber: string;
  state: string;
}

export interface Customer extends RegistrationData {
  id: string;
  insuranceStatus?: InsuranceStatus;
  insuranceName?: string;
  insuranceExpiryDate?: string;
  overallStatus: OverallStatus;
  overallStatusLink?: string;
  boltUrl?: string;
  registrationStatus?: string;
  tripsCompleted?: number;
  assignedAdminId?: string;
  assignedAdminName?: string;
  lastContactedAt?: string;
  contactCount: number;
  isContactedToday: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Admin {
  id: string;
  username: string;
  role: AdminRole;
  locationIncharge: string[];
  serviceIncharge: string[];
  accountStatusIncharge: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBio {
  id: string;
  adminId: string;
  profilePictureUrl?: string;
  displayName?: string;
  bioDescription?: string;
  phoneNumber?: string;
  email?: string;
  theme: 'light' | 'dark';
  updatedAt: string;
}

export interface AdminLeave {
  id: string;
  adminId: string;
  leaveType: LeaveType;
  startDate: string;
  endDate?: string;
  reason: string;
  documentUrl?: string;
  status: LeaveStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}
