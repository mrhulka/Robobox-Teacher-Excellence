// Shared data model. Classic script (no import/export) → these interfaces are global
// and visible to every other src file. Compiled output is type-only, so this emits nothing.

type Role = 'teacher' | 'mod' | 'ceo' | 'ops' | 'hr'; // 'mod' = coordinator, 'ceo' = leadership (Parth, Manish, Outsight)
type RagKey = 'green' | 'amber' | 'red';
type RagOrNone = RagKey | 'none';

interface School { id: string; name: string; mod: string; mapLink: string; locNote: string; lat: number | null; lng: number | null; teachers: string[]; }
interface Teacher { name: string; mod: string; schools: string[]; grades?: string[]; phone?: string; added?: boolean; }
interface SeedData { moderators: string[]; schools: School[]; teachers: Teacher[]; lessons: LessonPlan[]; profileHints: Record<string, { education?: string; location?: string }>; }

interface User { role: Role; name: string; mod?: string; token?: string; } // token: signed by api.php on the hosted site

interface Attendance { id?: string; teacher: string; date: string; inTime: string; inSchool: string; inLate: number; inDist: number; outTime?: string; outSchool?: string; outDist?: number; outEarly?: number | null; outOver?: number; overReason?: string; recon?: { type: string; reason: string; at: string; out?: string; status?: 'Pending' | 'Approved' | 'Rejected'; by?: string }; } // recon.out = the sign-out time she asked for; it becomes outTime only once her coordinator approves // outOver = minutes past her out time, with her reason
interface Feedback {
  id?: string; mod: string; teacher: string; school: string; date: string;
  grade: string; module: string; students: number;
  ratings: Record<string, number>; critical: Record<string, string>;
  judgement: { independence: string; improvement: string; action: string };
  rag: RagKey; note: string; safety: boolean; score: number | null;
  safetyFix?: { note: string; by: string; at: string }; // a flagged safety concern, resolved and closed
  actionPlan?: string; nextVisit?: string; // added later; older records may not have them
  inAt?: string; inDist?: number; // the coordinator's check-in at the school this review was written under
  grades?: string[]; modules?: string[]; // every standard and module this review covers (grade/module hold them joined, for older readers)
}
interface Leave { id?: string; teacher: string; mod?: string; type: string; from: string; to: string; reason: string; status: string; decidedBy?: string; decidedAt?: string; applicant?: 'mod'; }
interface ReqLine { component: string; qty: number; }
// `lines` is the current shape; `items`/`qty`/`category` are kept so older free-text requests still render.
interface Requisition {
  id?: string; ref?: string; teacher: string; mod?: string; school?: string; project: string;
  lines?: ReqLine[]; items?: string; qty?: number; category?: string;
  note: string; status: string; createdAt?: string;
  eta?: string; opsNote?: string; fulfilledAt?: string; // set by the operations team
  special?: boolean; specialReason?: string; decidedBy?: string; decidedAt?: string; // raised after the 5th: Parth or Manish approve before Operations sees it
}
interface Task { id?: string; teacher: string; title: string; detail: string; due: string; by: string; status: string; doneAt?: string; }
interface Material { id?: string; title: string; note: string; by: string; kind: 'link' | 'file'; link?: string; fileName?: string; size?: number; mime?: string; createdAt?: string; }
interface Notice { id?: string; title: string; body: string; by: string; createdAt: string; pinned?: boolean; fileId?: string; fileName?: string; fileSize?: number; }
interface Holiday { id?: string; date: string; name: string; }
interface SchoolEvent { id?: string; school: string; teacher: string; type: string; title: string; date: string; to?: string; note: string; createdAt: string; }
// Lesson plans: one per group (a batch from the training schedule, or a grade) per week (week = its Monday).
// `teachers` limits a plan to that batch's teachers; without it the plan is for every teacher.
interface LessonPlan { id?: string; week: string; grade: string; topic: string; activity: string; addedAt?: string; date?: string; trainer?: string; teachers?: string[]; }
interface PlanUpdate { id?: string; teacher: string; week: string; grade: string; status: 'Done' | 'Partly done' | 'Not done' | 'Not my class'; reason: string; at: string; late: boolean; }
// My profile — compulsory for teachers and coordinators (keyed by role + login name).
interface Profile { id?: string; role: Role; name: string; fullName: string; education: string; birthday: string; location: string; updatedAt: string; selfie?: string; stds?: string[]; } // selfie = 320 px JPEG data URL
// Changed passwords only (default = the person's name). key = role:name, hash = salted SHA-256.
// People added in the app (by Parth/Manish, or a coordinator for teachers). Merged with the seeded staff by STORE.
interface Member { id?: string; role: 'teacher' | 'mod'; name: string; schools: string[]; grades: string[]; phone?: string; addedBy: string; createdAt: string; }
// A coordinator's reason for visiting fewer schools than their monthly target (1 visit per school per month).
interface VisitReason { id?: string; mod: string; month: string; done: number; target: number; reason: string; at: string; }
// A coordinator arriving at a school: geofenced, it records the date and time she reached it. Reviews open only after it.
interface ModCheckin { id?: string; mod: string; school: string; date: string; at: string; dist: number; outAt?: string; outDist?: number; } // outAt = when she checked out (left)
// A teacher's weekly in/out times (key = weekday 1–6, Mon–Sat), sent from a month on; approved by their coordinator.
interface TimeSlot { school: string; in: string; out: string; }
interface Timing { id?: string; teacher: string; month: string; days: Record<string, TimeSlot | TimeSlot[]>; status: 'Pending' | 'Approved' | 'Rejected'; at: string; decidedBy?: string; decidedAt?: string; }
// Lesson plan from the Excel: per month and standard, 4 weeks of Theory + Activity (brk = holiday/exam week).
interface PlanWeek { t?: string; a?: string; brk?: string; }
// src/from/to/lesson/teachers/scopeMod are set on rows built from a module added in the app (see PlanModule).
interface PlanRow { m: string; std: string; module: string; weeks: PlanWeek[]; src?: string; from?: string; to?: string; lesson?: string; teachers?: string[]; scopeMod?: string; }
// A module added by a coordinator or Manish: lessons run one after another from `start`, each for `weeks` weeks.
// stds = the lesson's standards; tWeeks/aWeeks = weeks of Theory, then Practical (0 = none). theory/activity/weeks: older lessons (one span for both).
interface PlanLesson { name: string; stds?: string[]; tWeeks?: number; aWeeks?: number; theory?: boolean; activity?: boolean; weeks?: number; }
type PlanModuleDraft = { name: string; std: string; start: string; teachers: string[]; lessons: PlanLesson[] };
// pending = a coordinator's edit waiting for Parth/Manish (null once decided).
interface PlanModule { id?: string; name: string; std: string; start: string; teachers: string[]; lessons: PlanLesson[]; by: string; scopeMod?: string; at: string; pending?: PlanModuleDraft | null; pendingBy?: string | null; pendingAt?: string | null; }
type PlanPart = 'theory' | 'activity';
// A teacher's tick on one part, or her carry-forward request for it (to = the month it moves to, once approved).
interface PlanMark { id?: string; teacher: string; month: string; std: string; week: number; part: PlanPart; src?: string; state: 'done' | 'carry'; reason?: string; carry?: 'Pending' | 'Approved' | 'Rejected'; to?: string; decidedBy?: string; decidedAt?: string; at: string; doneAt?: string; }
// A change to the Excel plan for one month and grade: applied (live) and/or pending (a coordinator's, waiting for Parth/Manish).
interface PlanEdit { id?: string; m: string; std: string; applied?: { module: string; weeks: PlanWeek[] } | null; pending?: { module: string; weeks: PlanWeek[] } | null; pendingBy?: string | null; pendingAt?: string | null; by?: string; at?: string; }
interface Password { id?: string; key: string; hash: string; }
interface VisitPlan { id?: string; mod: string; school: string; date: string; note?: string; teacher?: string; status: 'Planned' | 'Done' | 'Not visited'; reason?: string; reasonAt?: string; }
// Cover: teachers sent to another school for some days. That school unlocks for their check-in on those days.
// sat = Saturday work: that Saturday becomes a working day for these teachers, with its own in/out times.
interface Assignment { id?: string; teachers: string[]; school: string; from: string; to: string; reason: string; by: string; at: string; sat?: boolean; in?: string; out?: string; }

// Every collection the store holds. Keys double as STORE.get() arguments.
interface Collections {
  schools: School[]; teachers: Teacher[]; moderators: string[];
  attendance: Attendance[]; feedback: Feedback[]; leaves: Leave[];
  requests: Requisition[]; tasks: Task[]; materials: Material[]; plans: VisitPlan[];
  notices: Notice[]; holidays: Holiday[]; events: SchoolEvent[];
  lessons: LessonPlan[]; planUpdates: PlanUpdate[]; profiles: Profile[]; passwords: Password[]; members: Member[]; visitReasons: VisitReason[]; modCheckins: ModCheckin[]; assignments: Assignment[]; timings: Timing[]; planMarks: PlanMark[]; planModules: PlanModule[]; planEdits: PlanEdit[]; kits: Kit[];
}

interface Kit { id: string; name: string; items: [string, number | string][]; by?: string; at?: string; } // [component, standard kit qty]
// top = decides (approves leave, loads lesson plans, adds coordinators, moves school pins); full = sees everything Parth sees;
// profiles = sees every profile + birthdays and the repository download.
interface Leader { name: string; title: string; top: boolean; full?: boolean; profiles?: boolean; backup?: boolean; tester?: boolean; posts?: boolean; } // posts = publishes official updates and library items // backup = downloads the full data backup // top = sees coordinator scores, approves leave, loads lesson plans

interface AppConfig {
  geofenceMeters: number;
  overtimeGraceMin: number;
  fenceBySchool: Record<string, number>;
  expectedStart: string;
  opsSlaDays: number;
  workDays: number[];
  ayStart: string;
  visitsFrom: string;
  leaders: Leader[];
  kits: Kit[];
  grades: string[];
  modules: string[];
  ratingScale: { v: number; label: string }[];
  pillars: { id: string; name: string; q: string[][] }[];
  critical: [string, string, string[]][];
  judgement: { independence: string[]; improvement: string[]; action: string[] };
  rag: { green: string; amber: string; red: string };
  leaveTypes: string[];
  eventTypes: string[];
}

interface Visit {
  school: string;
  teacher: string | null;
  ratings: Record<string, number | 'na'>;
  critical: Record<string, string>;
  judgement: Record<string, string>;
  step: 'pickTeacher' | 'form';
  inAt?: string; inDist?: number; // when and how far from the school the coordinator verified on arrival
}
