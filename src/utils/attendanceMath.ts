import { EligibilityStatus, Subject, SubjectMetrics } from '../types/attendance';

export const DEFAULT_TARGET_PERCENTAGE = 75;

export function calculateAttendanceMetrics(
  attendedClasses: number,
  totalClasses: number,
  targetPercentage = DEFAULT_TARGET_PERCENTAGE
): SubjectMetrics {
  const safeTarget = Math.min(99.9, Math.max(1, targetPercentage));

  if (totalClasses <= 0) {
    return {
      percentage: 0,
      missedClasses: 0,
      status: 'unstarted',
      statusLabel: 'No Classes Yet',
      safeBunks: 0,
      classesNeeded: 0,
      isEligible: false,
    };
  }

  const clampedAttended = Math.max(0, Math.min(attendedClasses, totalClasses));
  const percentage = (clampedAttended / totalClasses) * 100;
  const missedClasses = totalClasses - clampedAttended;
  const isEligible = percentage + 1e-9 >= targetPercentage;

  let status: EligibilityStatus = 'eligible';
  let statusLabel = `Eligible (≥${targetPercentage}%)`;

  if (percentage + 1e-9 < Math.max(0, targetPercentage - 10)) {
    status = 'shortage';
    statusLabel = 'Critical Shortage';
  } else if (!isEligible) {
    status = 'borderline';
    statusLabel = 'Borderline';
  }

  const safeBunks = isEligible
    ? Math.max(0, Math.floor((100 * clampedAttended + 1e-9) / targetPercentage - totalClasses))
    : 0;

  let classesNeeded = 0;
  if (!isEligible) {
    if (targetPercentage >= 100) {
      classesNeeded = Infinity;
    } else {
      const numerator = targetPercentage * totalClasses - 100 * clampedAttended;
      const denominator = 100 - safeTarget;
      classesNeeded = Math.max(0, Math.ceil((numerator - 1e-9) / denominator));
    }
  }

  return {
    percentage,
    missedClasses,
    status,
    statusLabel,
    safeBunks,
    classesNeeded,
    isEligible,
  };
}

export function calculateAggregateMetrics(
  subjects: Subject[],
  targetPercentage = DEFAULT_TARGET_PERCENTAGE
) {
  const totals = subjects.reduce(
    (acc, sub) => {
      acc.totalClasses += Math.max(0, sub.totalClasses);
      acc.attendedClasses += Math.max(0, Math.min(sub.attendedClasses, sub.totalClasses));
      const m = calculateAttendanceMetrics(sub.attendedClasses, sub.totalClasses, targetPercentage);
      if (sub.totalClasses > 0) {
        if (m.isEligible) acc.eligibleCount += 1;
        else if (m.status === 'borderline') acc.borderlineCount += 1;
        else acc.shortageCount += 1;
      }
      return acc;
    },
    {
      totalClasses: 0,
      attendedClasses: 0,
      eligibleCount: 0,
      borderlineCount: 0,
      shortageCount: 0,
    }
  );

  const overall = calculateAttendanceMetrics(
    totals.attendedClasses,
    totals.totalClasses,
    targetPercentage
  );

  return {
    ...totals,
    overall,
  };
}

export function simulateAttendanceChange(
  attendedClasses: number,
  totalClasses: number,
  addAttend: number,
  addSkip: number,
  targetPercentage = DEFAULT_TARGET_PERCENTAGE
) {
  const nextAttended = Math.max(0, attendedClasses + Math.max(0, addAttend));
  const nextTotal = Math.max(nextAttended, totalClasses + Math.max(0, addAttend) + Math.max(0, addSkip));
  return {
    nextAttended,
    nextTotal,
    metrics: calculateAttendanceMetrics(nextAttended, nextTotal, targetPercentage),
  };
}

export const SAMPLE_SUBJECTS: Omit<Subject, 'id' | 'updatedAt'>[] = [
  {
    code: 'CS301',
    name: 'Data Structures & Algorithms',
    teacherName: 'Dr. Ananya Rao',
    totalClasses: 42,
    attendedClasses: 36,
    credits: 4,
  },
  {
    code: 'CS304',
    name: 'Operating Systems',
    teacherName: 'Prof. Vikram Menon',
    totalClasses: 38,
    attendedClasses: 27,
    credits: 4,
  },
  {
    code: 'EC212',
    name: 'Digital Signal Processing',
    teacherName: 'Dr. Kavita Iyer',
    totalClasses: 35,
    attendedClasses: 21,
    credits: 3,
  },
  {
    code: 'MA205',
    name: 'Discrete Mathematics',
    teacherName: 'Prof. Siddharth Nair',
    totalClasses: 32,
    attendedClasses: 26,
    credits: 3,
  },
  {
    code: 'CS310',
    name: 'Computer Networks',
    teacherName: 'Dr. Meera Deshmukh',
    totalClasses: 28,
    attendedClasses: 20,
    credits: 3,
  },
];

export interface AttendancePersonality {
  title: string;
  rangeLabel: string;
  tagline: string;
  tone: 'emerald' | 'sky' | 'amber' | 'rose' | 'slate';
}

export function getAttendancePersonality(
  percentage: number,
  totalClasses: number
): AttendancePersonality {
  if (totalClasses <= 0) {
    return {
      title: 'Freshman Mystery',
      rangeLabel: '0 classes logged',
      tagline: 'Log your first class so the system can judge your life choices.',
      tone: 'slate',
    };
  }
  if (percentage >= 90) {
    return {
      title: "Principal's Favourite",
      rangeLabel: '90–100%',
      tagline: 'Do you even know where the college canteen is? Front-bench royalty.',
      tone: 'emerald',
    };
  }
  if (percentage >= 75) {
    return {
      title: 'Safe Zone Survivor',
      rangeLabel: '75–89%',
      tagline: 'Strategic bunking mathematician. Just enough presence to get the hall ticket.',
      tone: 'sky',
    };
  }
  if (percentage >= 50) {
    return {
      title: 'Attendance Criminal',
      rangeLabel: '50–74%',
      tagline: 'Wanted by the Attendance Police. Your alarm clock clearly hates you.',
      tone: 'amber',
    };
  }
  return {
    title: 'College Tourist',
    rangeLabel: 'Below 50%',
    tagline: 'You visit campus like a sightseeing attraction. Are you a student or a guest?',
    tone: 'rose',
  };
}

