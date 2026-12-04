export type AppPage =
  | 'welcome'
  | 'dashboard'
  | 'subjects'
  | 'add-subject'
  | 'calculator'
  | 'notifications'
  | 'chat';

export interface StudentProfile {
  name: string;
  registerNumber: string;
  department?: string;
  semester?: string;
  targetPercentage: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  teacherName: string;
  totalClasses: number;
  attendedClasses: number;
  credits?: number;
  updatedAt: string;
}

export type EligibilityStatus = 'eligible' | 'borderline' | 'shortage' | 'unstarted';

export interface SubjectMetrics {
  percentage: number;
  missedClasses: number;
  status: EligibilityStatus;
  statusLabel: string;
  safeBunks: number;
  classesNeeded: number;
  isEligible: boolean;
}

export type NotificationTone = 'critical' | 'warning' | 'celebration' | 'meme';

export interface FunnyNotification {
  id: string;
  subjectId?: string;
  subjectName?: string;
  tone: NotificationTone;
  title: string;
  message: string;
  quips: string;
  timestamp: string;
  read: boolean;
}
