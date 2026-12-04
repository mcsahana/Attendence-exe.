import { useCallback, useEffect, useState } from 'react';
import { StudentProfile, Subject } from '../types/attendance';
import { DEFAULT_TARGET_PERCENTAGE, SAMPLE_SUBJECTS } from '../utils/attendanceMath';

const STORAGE_KEY = 'attendance_exe_state_v1';

interface StoredState {
  student: StudentProfile | null;
  subjects: Subject[];
  readNotificationIds: string[];
}

const EMPTY_STATE: StoredState = {
  student: null,
  subjects: [],
  readNotificationIds: [],
};

function readStoredState(): StoredState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      student: parsed.student ?? null,
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [],
      readNotificationIds: Array.isArray(parsed.readNotificationIds)
        ? parsed.readNotificationIds
        : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function useAttendanceStore() {
  const [state, setState] = useState<StoredState>(() => readStoredState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const loginStudent = useCallback(
    (
      profile: Omit<StudentProfile, 'targetPercentage'> & { targetPercentage?: number },
      withSampleData = false
    ) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextSubjects =
          withSampleData && prev.subjects.length === 0
            ? SAMPLE_SUBJECTS.map((s) => ({
                ...s,
                id: createId(),
                updatedAt: now,
              }))
            : prev.subjects;

        return {
          ...prev,
          student: {
            name: profile.name.trim(),
            registerNumber: profile.registerNumber.trim().toUpperCase(),
            department: profile.department?.trim() || '',
            semester: profile.semester?.trim() || '',
            targetPercentage: profile.targetPercentage ?? DEFAULT_TARGET_PERCENTAGE,
          },
          subjects: nextSubjects,
        };
      });
    },
    []
  );

  const updateStudent = useCallback((updates: Partial<StudentProfile>) => {
    setState((prev) => {
      if (!prev.student) return prev;
      return {
        ...prev,
        student: {
          ...prev.student,
          ...updates,
        },
      };
    });
  }, []);

  const logoutStudent = useCallback(() => {
    setState((prev) => ({
      ...prev,
      student: null,
    }));
  }, []);

  const addSubject = useCallback(
    (input: Omit<Subject, 'id' | 'updatedAt'>) => {
      const newSubject: Subject = {
        ...input,
        id: createId(),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        subjects: [newSubject, ...prev.subjects],
      }));
      return newSubject;
    },
    []
  );

  const updateSubject = useCallback(
    (id: string, updates: Partial<Omit<Subject, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((sub) =>
          sub.id === id
            ? {
                ...sub,
                ...updates,
                updatedAt: new Date().toISOString(),
              }
            : sub
        ),
      }));
    },
    []
  );

  const deleteSubject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((sub) => sub.id !== id),
    }));
  }, []);

  const logSingleClass = useCallback((id: string, attended: boolean) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((sub) => {
        if (sub.id !== id) return sub;
        return {
          ...sub,
          totalClasses: sub.totalClasses + 1,
          attendedClasses: attended ? sub.attendedClasses + 1 : sub.attendedClasses,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const loadSampleCourses = useCallback(() => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      subjects: SAMPLE_SUBJECTS.map((s) => ({
        ...s,
        id: createId(),
        updatedAt: now,
      })),
    }));
  }, []);

  const clearAllSubjects = useCallback(() => {
    setState((prev) => ({
      ...prev,
      subjects: [],
      readNotificationIds: [],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => {
      if (prev.readNotificationIds.includes(id)) return prev;
      return {
        ...prev,
        readNotificationIds: [...prev.readNotificationIds, id],
      };
    });
  }, []);

  const markAllNotificationsRead = useCallback((ids: string[]) => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: Array.from(new Set([...prev.readNotificationIds, ...ids])),
    }));
  }, []);

  return {
    student: state.student,
    subjects: state.subjects,
    readNotificationIds: state.readNotificationIds,
    loginStudent,
    updateStudent,
    logoutStudent,
    addSubject,
    updateSubject,
    deleteSubject,
    logSingleClass,
    loadSampleCourses,
    clearAllSubjects,
    markNotificationRead,
    markAllNotificationsRead,
  };
}
