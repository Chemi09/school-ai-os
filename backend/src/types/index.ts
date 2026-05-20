export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  SCHOOL_ADMIN = 'school_admin',
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent',
  ACCOUNTANT = 'accountant',
}

export interface User {
  id: string;
  username: string;
  email: string;
  password_hash: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  phone?: string;
  avatar_url?: string;
  school_id?: string;
  language: 'fr' | 'en';
  theme: 'light' | 'dark';
  is_active: boolean;
  last_login?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface School {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  logo_url?: string;
  type: SchoolType;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export enum SchoolType {
  MATERNELLE = 'maternelle',
  PRIMAIRE = 'primaire',
  SECONDAIRE = 'secondaire',
  HUMANITES = 'humanites',
}

export enum SchoolOption {
  INFORMATIQUE = 'informatique',
  COMMERCIALE = 'commerciale',
  LITTERAIRE = 'litteraire',
  SCIENTIFIQUE = 'scientifique',
  PEDAGOGIE = 'pedagogie',
}

export interface AcademicYear {
  id: string;
  name: string;
  start_date: Date;
  end_date: Date;
  is_current: boolean;
  school_id: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  level: string;
  option?: SchoolOption;
  school_id: string;
  academic_year_id: string;
  capacity: number;
  teacher_id?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  coefficient: number;
  class_id: string;
  teacher_id: string;
  max_grade: number;
}

export interface Grade {
  id: string;
  student_id: string;
  course_id: string;
  period: string;
  value: number;
  max_value: number;
  comment?: string;
  created_by: string;
  created_at: Date;
}

export interface Attendance {
  id: string;
  student_id: string;
  class_id: string;
  date: Date;
  status: 'present' | 'absent' | 'late' | 'excused';
  note?: string;
  recorded_by: string;
}

export interface Fee {
  id: string;
  student_id: string;
  school_id: string;
  academic_year_id: string;
  type: string;
  total_amount: number;
  paid_amount: number;
  currency: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue';
  due_date: Date;
}

export interface Payment {
  id: string;
  fee_id: string;
  amount: number;
  currency: string;
  method: 'cash' | 'mpesa' | 'airtel_money' | 'orange_money' | 'bank_transfer';
  reference: string;
  status: 'pending' | 'confirmed' | 'failed';
  paid_at: Date;
  confirmed_by?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error' | 'alert';
  channel: 'in_app' | 'email' | 'sms';
  is_read: boolean;
  data?: Record<string, unknown>;
  created_at: Date;
}

export interface AuditLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  created_at: Date;
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
  schoolId?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
