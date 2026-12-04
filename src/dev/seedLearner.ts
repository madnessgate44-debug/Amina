/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * A demo learner, for recording the app.
 *
 * Only reachable with an explicit `?dev=1&seed=fr` or `?dev=1&seed=ar` on the URL, and it refuses
 * to touch a profile that is already onboarded, so a real child's data is
 * never overwritten. It exists so the lesson can be recorded in French without
 * walking the welcome flow by hand.
 */
import { storageService } from '../services/storage';
import { isDevMode } from '../utils/devMode';
import { Student } from '../types';

export async function maybeSeedDevLearner(): Promise<void> {
  try {
    const asked = new URLSearchParams(window.location.search).get('seed');
    if (asked !== 'fr' && asked !== 'ar') return;
    const arabic = asked === 'ar';
    if (!isDevMode()) return;

    const existing = await storageService.getStudent();
    if (existing && existing.isOnboarded) return;

    const now = new Date().toISOString();
    const student: Student = {
      id: arabic ? 'student_dev_ar' : 'student_dev_fr',
      name: arabic ? 'ياسمين' : 'Lina',
      age: 11,
      grade: 'الصف الخامس الابتدائي (Grade 5)',
      country: 'مصر (Egypt)',
      curriculum: 'French Track — Egyptian National + French Curriculum',
      academicYear: '2026 – 2027',
      curriculumTrack: 'french_bilingual',
      preferredLanguage: arabic ? 'ar' : 'fr',
      subjects: [],
      interviewAnswers: {
        enjoyMost: '',
        hardest: '',
        learningStyle: 'visual',
        sessionDuration: '15min',
        upcomingExams: '',
      },
      addressForm: 'f',
      isOnboarded: true,
      createdAt: now,
      updatedAt: now,
    };
    await storageService.saveStudent(student);

    const settings = await storageService.getSettings();
    await storageService.saveSettings({ ...settings, language: arabic ? 'ar' : 'fr' });
  } catch {
    // A demo profile is a convenience: if it fails, the app boots as it would.
  }
}
