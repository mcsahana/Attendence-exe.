import { FunnyNotification, StudentProfile, Subject } from '../types/attendance';
import { calculateAttendanceMetrics } from './attendanceMath';

export const ROAST_LOW_ATTENDANCE_ENGLISH = [
  'Are you a student or a guest at this college?',
  'Your attendance is lower than my phone battery at 2 AM.',
  '75% is not a suggestion! Even your shadow attends more classes than you.',
  'At this point, your ID card is just an expensive bookmark.',
  'Teachers think you are an urban legend from the admission register.',
  'Your sleep schedule is thriving, but your hall ticket is filing for divorce.',
];

export const ROAST_KANNADA_ENGLISH = [
  'College ge bartirodu festival ge maatra na?',
  'Attendance nodi system gu shock aythu!',
  '8:30 AM class ge banni guru, bed sheet ge attendance sigalla!',
  'Bunk maadodu hobby aagoytha? Exam hall ticket ge pray maadi!',
  'Teacher nimma hesaru register alli huduktha iddare, campus alli alla!',
  'Canteen alli full attendance, classroom alli ghost mode na?',
];

export const ROAST_SAFE_HIGH = [
  '75%+ achieved! You actually remember what your classroom walls look like.',
  'Attendance Police scanned your profile and reluctantly walked away.',
  'Certified Safe Zone Survivor — enjoy that strategic chai break guilt-free.',
  'Full topper energy! Aaram aagi 1-2 classes bunk maadi, tension illa!',
];

export const ATTENDANCE_POLICE_LINES = [
  'Attendance Police have entered the chat! 75% is not a suggestion!',
  'SIREN ALERT: Put down the canteen samosa and sprint to Block B!',
  '75% is not a suggestion! One more bunk and the HOD sends a formal invitation.',
  'Attendance Police Checkpoint: Your morning snooze button is under arrest.',
];

export const LOADING_DRAMA_MESSAGES = [
  'Searching for your missing attendance...',
  'Convincing your teacher...',
  'Calculating your college survival chances...',
];

export const USELESS_BUTTON_SURPRISES = [
  {
    title: 'I literally said "Don\'t Click Me"!',
    body: 'Congratulations, you clicked it anyway. Your attendance stayed the same, but your curiosity just failed a surprise test.',
  },
  {
    title: 'Secret Bunk Pass Unlocked... NOT!',
    body: 'Nice try! There is no free +10% attendance glitch here. Go attend your next lecture.',
  },
  {
    title: 'System Shocked!',
    body: 'Ninge heliddu artha aaglilva? "Don\'t Click Me" andre click maadbeka?! Back to studying!',
  },
  {
    title: 'Achievement Unlocked: Chronic Clicker',
    body: 'If you showed this much dedication to 8 AM classes, you would be Principal\'s Favourite by now.',
  },
];

export function pickRoastForAttendance(
  percentage: number,
  totalClasses: number,
  subjectName?: string
): { english: string; kanglish: string } {
  if (totalClasses <= 0) {
    return {
      english: 'Zero classes logged so far. Add your classes so the roast engine can judge fairly!',
      kanglish: 'Classes add maadi guru, aamele roast maadona!',
    };
  }
  if (percentage < 75) {
    const idxE = Math.floor(Math.random() * ROAST_LOW_ATTENDANCE_ENGLISH.length);
    const idxK = Math.floor(Math.random() * ROAST_KANNADA_ENGLISH.length);
    const prefix = subjectName ? `[${subjectName}] ` : '';
    return {
      english: `${prefix}${ROAST_LOW_ATTENDANCE_ENGLISH[idxE]}`,
      kanglish: ROAST_KANNADA_ENGLISH[idxK],
    };
  }
  const idxS = Math.floor(Math.random() * ROAST_SAFE_HIGH.length);
  return {
    english: ROAST_SAFE_HIGH[idxS],
    kanglish: 'Sakkath attendance! Attendance Police nimma hatra baralla.',
  };
}

const SHORTAGE_TEMPLATES = [
  (sub: Subject, pct: string, needed: number) => ({
    title: `Attendance Police Alert: ${sub.name}`,
    message: `Sitting at ${pct}% with ${sub.teacherName}. Are you a student or a guest at this college? Attend ${needed} straight classes just to hit 75%.`,
    quips: 'Kannada Roast: "College ge bartirodu festival ge maatra na?"',
  }),
  (sub: Subject, pct: string, needed: number) => ({
    title: `75% is not a suggestion! (${sub.code || sub.name})`,
    message: `${pct}% attendance means Attendance Police have entered the chat! Show up for ${needed} consecutive lectures without blinking.`,
    quips: 'Kannada Roast: "Attendance nodi system gu shock aythu!"',
  }),
  (sub: Subject, pct: string, needed: number) => ({
    title: `${sub.teacherName} thinks you transferred colleges`,
    message: `With ${pct}% logged in ${sub.name}, one more missed morning class and you'll be writing an apology novel. Needed: ${needed} straight sessions.`,
    quips: 'Kannada Roast: "8:30 AM class ge banni guru, bed sheet ge attendance sigalla!"',
  }),
];

const BORDERLINE_TEMPLATES = [
  (sub: Subject, pct: string, needed: number) => ({
    title: `Living dangerously in ${sub.name}`,
    message: `You're at ${pct}% — close enough to smell 75%, far enough for Attendance Police to watch you. ${needed} more ${needed === 1 ? 'class' : 'classes'} will lock eligibility.`,
    quips: 'Kannada Roast: "Canteen alli full attendance, classroom alli ghost mode na?"',
  }),
  (sub: Subject, pct: string, needed: number) => ({
    title: `${sub.code || sub.name} is one snooze button away from trouble`,
    message: `At ${pct}%, ${sub.teacherName}'s lecture is mandatory now. Attend ${needed} more ${needed === 1 ? 'session' : 'sessions'} to survive.`,
    quips: 'Do not trust the friend who texts "mass bunk confirmed?" at midnight.',
  }),
];

const ELIGIBLE_TEMPLATES = [
  (sub: Subject, pct: string, bunks: number) => ({
    title:
      bunks > 0
        ? `${sub.name} unlocked ${bunks} guilt-free ${bunks === 1 ? 'bunk' : 'bunks'}`
        : `Right on the razor's edge in ${sub.name}`,
    message:
      bunks > 0
        ? `Flexing ${pct}% with ${sub.teacherName}. You can safely skip ${bunks} upcoming ${bunks === 1 ? 'class' : 'classes'} and stay in the safe zone.`
        : `At ${pct}%, you meet the requirement with zero buffer. Guard that streak!`,
    quips: 'Sakkath! Attendance Police have left the chat for this subject.',
  }),
];

const GENERAL_COLLEGE_MEMES = [
  {
    title: 'Attendance Police Official Notice',
    message: 'Attendance Police have entered the chat! 75% is not a suggestion — it is a survival law.',
    quips: 'Kannada Roast: "Bunk maadodu hobby aagoytha? Exam hall ticket ge pray maadi!"',
  },
  {
    title: 'The "Is sir taking attendance today?" group chat trap',
    message: '90% of attendance shortages begin with someone typing "nobody is going today" at 7:55 AM.',
    quips: 'Kannada Roast: "Attendance nodi system gu shock aythu!"',
  },
  {
    title: 'Festival Visitor Check',
    message: 'If you only show up on cultural fest days and exam days, the system politely asks: College ge bartirodu festival ge maatra na?',
    quips: 'Use the Simulator tab before taking an impromptu chai break.',
  },
];

export function generateFunnyNotifications(
  subjects: Subject[],
  student: StudentProfile
): FunnyNotification[] {
  const target = student.targetPercentage || 75;
  const now = new Date().toISOString();
  const list: FunnyNotification[] = [];

  subjects.forEach((sub, idx) => {
    if (sub.totalClasses <= 0) return;
    const m = calculateAttendanceMetrics(sub.attendedClasses, sub.totalClasses, target);
    const pct = m.percentage.toFixed(1);

    if (m.status === 'shortage') {
      const tpl = SHORTAGE_TEMPLATES[idx % SHORTAGE_TEMPLATES.length](sub, pct, m.classesNeeded);
      list.push({
        id: `notif-${sub.id}-shortage`,
        subjectId: sub.id,
        subjectName: sub.name,
        tone: 'critical',
        title: tpl.title,
        message: tpl.message,
        quips: tpl.quips,
        timestamp: now,
        read: false,
      });
    } else if (m.status === 'borderline') {
      const tpl = BORDERLINE_TEMPLATES[idx % BORDERLINE_TEMPLATES.length](sub, pct, m.classesNeeded);
      list.push({
        id: `notif-${sub.id}-borderline`,
        subjectId: sub.id,
        subjectName: sub.name,
        tone: 'warning',
        title: tpl.title,
        message: tpl.message,
        quips: tpl.quips,
        timestamp: now,
        read: false,
      });
    } else {
      const tpl = ELIGIBLE_TEMPLATES[idx % ELIGIBLE_TEMPLATES.length](sub, pct, m.safeBunks);
      list.push({
        id: `notif-${sub.id}-eligible`,
        subjectId: sub.id,
        subjectName: sub.name,
        tone: 'celebration',
        title: tpl.title,
        message: tpl.message,
        quips: tpl.quips,
        timestamp: now,
        read: false,
      });
    }
  });

  GENERAL_COLLEGE_MEMES.forEach((meme, idx) => {
    list.push({
      id: `notif-meme-${idx}`,
      tone: 'meme',
      title: meme.title,
      message: meme.message,
      quips: meme.quips,
      timestamp: now,
      read: false,
    });
  });

  return list;
}

export const EXCUSE_ROULETTE_LINES = [
  'My alarm rang in silent mode inside my dreams.',
  'The campus shuttle took an unscheduled philosophical detour.',
  'I was debugging a semicolon in my head and walked past the classroom.',
  'My roommate locked the door from outside to "protect my sleep cycle."',
  'Heavy localized gravity kept me pinned to the mattress until 9:15 AM.',
  'I thought today was Sunday because the mess served poori.',
  'Google Maps routed me straight to the canteen instead of Block C.',
];
