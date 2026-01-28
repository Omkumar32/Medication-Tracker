import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Medication = {
  id: string;
  name: string;
  genericName?: string;
  dosage: string;
  frequency: 'once' | 'twice' | 'thrice' | 'four-times' | 'as-needed';
  times: string[]; // e.g., ['08:00', '20:00']
  startDate: string;
  endDate?: string;
  refillDate?: string;
  remainingPills: number;
  totalPills: number;
  prescribingDoctor?: string;
  pharmacy?: string;
  instructions?: string;
  shape?: 'round' | 'oval' | 'capsule' | 'square';
  color?: string;
  rxcui?: string; // RxNorm Concept Unique Identifier
};

export type DoseRecord = {
  id: string;
  medicationId: string;
  scheduledTime: string;
  takenTime?: string;
  status: 'taken' | 'missed' | 'skipped' | 'pending';
  notes?: string;
};

export type SideEffect = {
  id: string;
  medicationId: string;
  effect: string;
  severity: 'mild' | 'moderate' | 'severe';
  date: string;
  notes?: string;
};

export type Interaction = {
  severity: 'major' | 'moderate' | 'minor';
  description: string;
  drugNames: string[];
};

export type CaregiverContact = {
  id: string;
  name: string;
  relationship: string;
  email?: string;
  phone?: string;
  notifyOnMissed: boolean;
  notifyOnRefill: boolean;
};

export type NotificationSettings = {
  enabled: boolean;
  reminderMinutesBefore: number;
  missedDoseReminder: boolean;
  refillReminder: boolean;
  refillDaysBefore: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
};

export type UserProfile = {
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  allergies: string[];
  conditions: string[];
};

type MedicationStore = {
  medications: Medication[];
  doseRecords: DoseRecord[];
  sideEffects: SideEffect[];
  interactions: Interaction[];
  caregivers: CaregiverContact[];
  notificationSettings: NotificationSettings;
  userProfile: UserProfile;
  
  // Medication actions
  addMedication: (medication: Medication) => void;
  updateMedication: (id: string, medication: Partial<Medication>) => void;
  deleteMedication: (id: string) => void;
  
  // Dose tracking actions
  recordDose: (record: DoseRecord) => void;
  updateDoseRecord: (id: string, updates: Partial<DoseRecord>) => void;
  
  // Side effects actions
  addSideEffect: (sideEffect: SideEffect) => void;
  deleteSideEffect: (id: string) => void;
  
  // Interaction actions
  setInteractions: (interactions: Interaction[]) => void;
  
  // Caregiver actions
  addCaregiver: (caregiver: CaregiverContact) => void;
  updateCaregiver: (id: string, caregiver: Partial<CaregiverContact>) => void;
  deleteCaregiver: (id: string) => void;
  
  // Settings actions
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  
  // Utility functions
  getAdherenceRate: (days?: number) => number;
  getCurrentStreak: () => number;
  getLongestStreak: () => number;
  getUpcomingDoses: () => Array<{ medication: Medication; time: string }>;
  getMedicationsNeedingRefill: (daysThreshold?: number) => Medication[];
};

export const useMedicationStore = create<MedicationStore>()(
  persist(
    (set, get) => ({
      medications: [],
      doseRecords: [],
      sideEffects: [],
      interactions: [],
      caregivers: [],
      notificationSettings: {
        enabled: true,
        reminderMinutesBefore: 15,
        missedDoseReminder: true,
        refillReminder: true,
        refillDaysBefore: 7,
        soundEnabled: true,
        vibrationEnabled: true,
      },
      userProfile: {
        name: '',
        allergies: [],
        conditions: [],
      },

      addMedication: (medication) =>
        set((state) => ({ medications: [...state.medications, medication] })),

      updateMedication: (id, medication) =>
        set((state) => ({
          medications: state.medications.map((m) =>
            m.id === id ? { ...m, ...medication } : m
          ),
        })),

      deleteMedication: (id) =>
        set((state) => ({
          medications: state.medications.filter((m) => m.id !== id),
          doseRecords: state.doseRecords.filter((r) => r.medicationId !== id),
          sideEffects: state.sideEffects.filter((s) => s.medicationId !== id),
        })),

      recordDose: (record) =>
        set((state) => ({ doseRecords: [...state.doseRecords, record] })),

      updateDoseRecord: (id, updates) =>
        set((state) => ({
          doseRecords: state.doseRecords.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        })),

      addSideEffect: (sideEffect) =>
        set((state) => ({ sideEffects: [...state.sideEffects, sideEffect] })),

      deleteSideEffect: (id) =>
        set((state) => ({
          sideEffects: state.sideEffects.filter((s) => s.id !== id),
        })),

      setInteractions: (interactions) => set({ interactions }),

      addCaregiver: (caregiver) =>
        set((state) => ({ caregivers: [...state.caregivers, caregiver] })),

      updateCaregiver: (id, caregiver) =>
        set((state) => ({
          caregivers: state.caregivers.map((c) =>
            c.id === id ? { ...c, ...caregiver } : c
          ),
        })),

      deleteCaregiver: (id) =>
        set((state) => ({
          caregivers: state.caregivers.filter((c) => c.id !== id),
        })),

      updateNotificationSettings: (settings) =>
        set((state) => ({
          notificationSettings: { ...state.notificationSettings, ...settings },
        })),

      updateUserProfile: (profile) =>
        set((state) => ({
          userProfile: { ...state.userProfile, ...profile },
        })),

      getAdherenceRate: (days = 7) => {
        const { doseRecords } = get();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const recentRecords = doseRecords.filter(
          (r) => new Date(r.scheduledTime) >= cutoffDate
        );

        if (recentRecords.length === 0) return 100;

        const takenCount = recentRecords.filter((r) => r.status === 'taken').length;
        return Math.round((takenCount / recentRecords.length) * 100);
      },

      getCurrentStreak: () => {
        const { doseRecords } = get();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let streak = 0;
        let checkDate = new Date(today);

        while (true) {
          const dayStart = new Date(checkDate);
          dayStart.setHours(0, 0, 0, 0);
          const dayEnd = new Date(checkDate);
          dayEnd.setHours(23, 59, 59, 999);

          const dayRecords = doseRecords.filter((r) => {
            const recordDate = new Date(r.scheduledTime);
            return recordDate >= dayStart && recordDate <= dayEnd;
          });

          if (dayRecords.length === 0) break;

          const allTaken = dayRecords.every((r) => r.status === 'taken');
          if (!allTaken) break;

          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        }

        return streak;
      },

      getLongestStreak: () => {
        const { doseRecords } = get();
        if (doseRecords.length === 0) return 0;

        const sortedRecords = [...doseRecords].sort(
          (a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
        );

        let maxStreak = 0;
        let currentStreak = 0;
        let lastDate: Date | null = null;

        for (const record of sortedRecords) {
          const recordDate = new Date(record.scheduledTime);
          recordDate.setHours(0, 0, 0, 0);

          if (record.status === 'taken') {
            if (!lastDate || recordDate.getTime() === lastDate.getTime()) {
              lastDate = recordDate;
            } else if (
              recordDate.getTime() === lastDate.getTime() + 86400000
            ) {
              currentStreak++;
              lastDate = recordDate;
            } else {
              maxStreak = Math.max(maxStreak, currentStreak);
              currentStreak = 1;
              lastDate = recordDate;
            }
          } else {
            maxStreak = Math.max(maxStreak, currentStreak);
            currentStreak = 0;
            lastDate = null;
          }
        }

        return Math.max(maxStreak, currentStreak);
      },

      getUpcomingDoses: () => {
        const { medications } = get();
        const now = new Date();
        const upcoming: Array<{ medication: Medication; time: string }> = [];

        medications.forEach((med) => {
          med.times.forEach((time) => {
            const [hours, minutes] = time.split(':').map(Number);
            const doseTime = new Date();
            doseTime.setHours(hours, minutes, 0, 0);

            if (doseTime > now) {
              upcoming.push({ medication: med, time });
            }
          });
        });

        return upcoming.sort((a, b) => {
          const timeA = a.time.split(':').map(Number);
          const timeB = b.time.split(':').map(Number);
          return timeA[0] * 60 + timeA[1] - (timeB[0] * 60 + timeB[1]);
        });
      },

      getMedicationsNeedingRefill: (daysThreshold = 7) => {
        const { medications } = get();
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() + daysThreshold);

        return medications.filter((med) => {
          if (!med.refillDate) return false;
          const refillDate = new Date(med.refillDate);
          return refillDate <= cutoffDate;
        });
      },
    }),
    {
      name: 'medication-storage',
    }
  )
);