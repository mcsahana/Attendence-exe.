/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppShell } from './components/AppShell';
import {
  AttendancePolicePopup,
  LoadingDramaOverlay,
  RoastModal,
  UselessButtonModal,
} from './components/DramaOverlays';
import { useAttendanceStore } from './hooks/useAttendanceStore';
import { AddSubjectPage } from './pages/AddSubjectPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { DashboardPage } from './pages/DashboardPage';
import { KanglishChatPage } from './pages/KanglishChatPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { WelcomeLoginPage } from './pages/WelcomeLoginPage';
import { AppPage, StudentProfile } from './types/attendance';
import {
  calculateAggregateMetrics,
  getAttendancePersonality,
} from './utils/attendanceMath';
import {
  ATTENDANCE_POLICE_LINES,
  ROAST_KANNADA_ENGLISH,
  generateFunnyNotifications,
} from './utils/funnyNotifications';
import { soundEngine } from './utils/soundEffects';

export default function App() {
  const {
    student,
    subjects,
    readNotificationIds,
    loginStudent,
    logoutStudent,
    addSubject,
    updateSubject,
    deleteSubject,
    logSingleClass,
    loadSampleCourses,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAttendanceStore();

  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [calculatorSubjectId, setCalculatorSubjectId] = useState<string | null>(null);
  const [focusLogin, setFocusLogin] = useState(false);

  // Interactive comedy / drama states
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [loadingDramaVisible, setLoadingDramaVisible] = useState(false);
  const [pendingLogin, setPendingLogin] = useState<{
    profile: Omit<StudentProfile, 'targetPercentage'> & { targetPercentage?: number };
    withSampleData: boolean;
  } | null>(null);

  const [policeVisible, setPoliceVisible] = useState(false);
  const [policeIdx, setPoliceIdx] = useState(0);
  const [roastOpen, setRoastOpen] = useState(false);
  const [uselessOpen, setUselessOpen] = useState(false);
  const [uselessCount, setUselessCount] = useState(0);

  useEffect(() => {
    soundEngine.enabled = soundEnabled;
  }, [soundEnabled]);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.enabled = next;
      if (next) soundEngine.playClick();
      return next;
    });
  };

  const triggerPoliceAlert = useCallback(() => {
    setPoliceIdx((i) => i + 1);
    setPoliceVisible(true);
    soundEngine.playSiren();
  }, []);

  const handleOpenRoast = useCallback(() => {
    soundEngine.playRoastBuzz();
    setRoastOpen(true);
  }, []);

  const handleUselessClick = useCallback(() => {
    setUselessCount((c) => c + 1);
    setUselessOpen(true);
    soundEngine.playRoastBuzz();
  }, []);

  const handleCompleteLoadingDrama = useCallback(() => {
    if (pendingLogin) {
      loginStudent(pendingLogin.profile, pendingLogin.withSampleData);
      setPendingLogin(null);
      setCurrentPage('dashboard');
      soundEngine.playSuccess();
    }
    setLoadingDramaVisible(false);
  }, [pendingLogin, loginStudent]);

  const handleLogClassWithDrama = useCallback(
    (id: string, attended: boolean) => {
      logSingleClass(id, attended);
      if (attended) {
        soundEngine.playSuccess();
      } else {
        triggerPoliceAlert();
      }
    },
    [logSingleClass, triggerPoliceAlert]
  );

  const unreadNotifications = useMemo(() => {
    if (!student) return 0;
    const all = generateFunnyNotifications(subjects, student);
    return all.filter((n) => !readNotificationIds.includes(n.id)).length;
  }, [student, subjects, readNotificationIds]);

  const aggregate = useMemo(() => {
    const target = student?.targetPercentage ?? 75;
    return calculateAggregateMetrics(subjects, target);
  }, [subjects, student]);

  const personality = useMemo(
    () => getAttendancePersonality(aggregate.overall.percentage, aggregate.totalClasses),
    [aggregate]
  );

  const handleSimulateSubject = (subjectId: string) => {
    soundEngine.playClick();
    setCalculatorSubjectId(subjectId);
    setCurrentPage('calculator');
  };

  const handleLogout = useCallback(() => {
    soundEngine.playClick();
    setPoliceVisible(false);
    logoutStudent();
    setFocusLogin(true);
    setCurrentPage('dashboard');
  }, [logoutStudent]);

  return (
    <>
      {!student || currentPage === 'welcome' ? (
        <WelcomeLoginPage
          existingSubjectCount={subjects.length}
          activeStudent={student}
          focusLogin={focusLogin}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onPlayClick={() => soundEngine.playClick()}
          onUselessClick={handleUselessClick}
          onReturnToDashboard={() => {
            setFocusLogin(false);
            setCurrentPage('dashboard');
          }}
          onLogout={handleLogout}
          onLogin={(profile, withSampleData) => {
            setFocusLogin(false);
            setPendingLogin({ profile, withSampleData });
            setLoadingDramaVisible(true);
          }}
        />
      ) : (
        <AppShell
          currentPage={currentPage}
          onNavigate={(page) => {
            soundEngine.playClick();
            setFocusLogin(false);
            setCurrentPage(page);
          }}
          student={student}
          unreadNotifications={unreadNotifications}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onUselessClick={handleUselessClick}
          onLogout={handleLogout}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentPage === 'dashboard' && (
                <DashboardPage
                  student={student}
                  subjects={subjects}
                  unreadCount={unreadNotifications}
                  onNavigate={setCurrentPage}
                  onLogClass={handleLogClassWithDrama}
                  onLoadSamples={() => {
                    loadSampleCourses();
                    soundEngine.playSuccess();
                  }}
                  onSimulateSubject={handleSimulateSubject}
                  onOpenRoast={handleOpenRoast}
                  onSummonPolice={triggerPoliceAlert}
                  onLogout={handleLogout}
                />
              )}

              {currentPage === 'subjects' && (
                <SubjectsPage
                  subjects={subjects}
                  targetPercentage={student.targetPercentage}
                  onUpdateSubject={updateSubject}
                  onDeleteSubject={deleteSubject}
                  onLogClass={handleLogClassWithDrama}
                  onNavigate={setCurrentPage}
                  onSimulateSubject={handleSimulateSubject}
                />
              )}

              {currentPage === 'add-subject' && (
                <AddSubjectPage
                  targetPercentage={student.targetPercentage}
                  onAddSubject={(sub) => {
                    addSubject(sub);
                    soundEngine.playSuccess();
                  }}
                  onNavigate={setCurrentPage}
                />
              )}

              {currentPage === 'calculator' && (
                <CalculatorPage
                  subjects={subjects}
                  defaultTarget={student.targetPercentage}
                  initialSubjectId={calculatorSubjectId}
                  onUpdateSubjectCounts={(id, totalClasses, attendedClasses) => {
                    updateSubject(id, { totalClasses, attendedClasses });
                    soundEngine.playSuccess();
                  }}
                />
              )}

              {currentPage === 'notifications' && (
                <NotificationsPage
                  student={student}
                  subjects={subjects}
                  readIds={readNotificationIds}
                  onMarkRead={markNotificationRead}
                  onMarkAllRead={markAllNotificationsRead}
                  onOpenRoast={handleOpenRoast}
                  onSummonPolice={triggerPoliceAlert}
                  onOpenChat={() => {
                    soundEngine.playClick();
                    setCurrentPage('chat');
                  }}
                />
              )}

              {currentPage === 'chat' && (
                <KanglishChatPage
                  student={student}
                  subjects={subjects}
                  onPlayClick={() => soundEngine.playClick()}
                  onPlayReply={() => soundEngine.playSuccess()}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </AppShell>
      )}

      {/* Global Interactive Drama Overlays */}
      <LoadingDramaOverlay
        visible={loadingDramaVisible}
        onComplete={handleCompleteLoadingDrama}
      />

      <AttendancePolicePopup
        visible={policeVisible}
        message={ATTENDANCE_POLICE_LINES[policeIdx % ATTENDANCE_POLICE_LINES.length]}
        kanglishLine={ROAST_KANNADA_ENGLISH[policeIdx % ROAST_KANNADA_ENGLISH.length]}
        onDismiss={() => setPoliceVisible(false)}
        onOpenRoast={() => {
          setPoliceVisible(false);
          handleOpenRoast();
        }}
      />

      <RoastModal
        visible={roastOpen}
        percentage={aggregate.overall.percentage}
        totalClasses={aggregate.totalClasses}
        personality={personality}
        onClose={() => setRoastOpen(false)}
        onPlayRoastSound={() => soundEngine.playRoastBuzz()}
      />

      <UselessButtonModal
        visible={uselessOpen}
        clickCount={uselessCount}
        onClose={() => setUselessOpen(false)}
      />
    </>
  );
}
