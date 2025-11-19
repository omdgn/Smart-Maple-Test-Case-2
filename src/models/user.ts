interface Department {
  departmentId: string;
  name: string;
  role: number;
}
export interface UserInstance {
  id: string;
  name: string;
  phoneNumber: string | null;
  email: string;
  isVerified: boolean;
  organizationId: string;
  organizationPlan: string;
  departments: Department[];
  role: string; // NEW - Saga'da normalize ediliyor, artık string
  currentDepartmentId: string;
  language: string;
}