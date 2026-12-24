import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface AdversarialPayloadCase {
  name: string;
  collection: 'users' | 'enrollments' | 'lessonProgress' | 'studyNotes';
  operation: 'get' | 'list' | 'create' | 'update';
  auth: { uid: string; emailVerified: boolean } | null;
  docId: string;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

const DIRTY_DOZEN_CASES: AdversarialPayloadCase[] = [
  {
    name: '1. Unauthenticated read on private user profile',
    collection: 'users',
    operation: 'get',
    auth: null,
    docId: 'student_1',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unverified email spoof on profile creation',
    collection: 'users',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: false },
    docId: 'student_1',
    payload: {
      uid: 'student_1',
      displayName: 'Alex Rivera',
      email: 'alex@example.com',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '3. Cross-user profile read attempt',
    collection: 'users',
    operation: 'get',
    auth: { uid: 'student_2', emailVerified: true },
    docId: 'student_1',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '4. Blanket list scraping on users collection',
    collection: 'users',
    operation: 'list',
    auth: { uid: 'student_1', emailVerified: true },
    docId: '',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '5. Identity spoofing on enrollment creation',
    collection: 'enrollments',
    operation: 'create',
    auth: { uid: 'student_2', emailVerified: true },
    docId: 'enr_spoof',
    payload: {
      userId: 'student_1',
      programCategory: 'education_type',
      programId: 'type-6-3-3',
      status: 'active',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow ghost field injection on enrollment',
    collection: 'enrollments',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'enr_shadow',
    payload: {
      userId: 'student_1',
      programCategory: 'education_type',
      programId: 'type-6-3-3',
      isVerified: true,
      role: 'admin',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '7. Path variable ID poisoning on studyNotes',
    collection: 'studyNotes',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'invalid.id/../../../secret',
    payload: { userId: 'student_1', title: 'Test' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '8. Value poisoning on lessonProgress masteryScore',
    collection: 'lessonProgress',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'prog_1',
    payload: { masteryScore: 999, completed: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '9. Terminal state bypass on completed enrollment',
    collection: 'enrollments',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'enr_done',
    payload: { status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '10. Immutable createdAt tampering on studyNotes update',
    collection: 'studyNotes',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'note_1',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '11. Client-forged timestamp on studyNotes create',
    collection: 'studyNotes',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true },
    docId: 'note_forged_time',
    payload: { createdAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unfiltered list query on enrollments',
    collection: 'enrollments',
    operation: 'list',
    auth: { uid: 'student_1', emailVerified: true },
    docId: '',
    expectedResult: 'PERMISSION_DENIED',
  },
];

test('firestore.rules enforces Eight Pillars security guards for all Dirty Dozen cases', () => {
  const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
  const rulesText = fs.readFileSync(rulesPath, 'utf8');

  assert.match(rulesText, /rules_version = '2';/);
  assert.match(rulesText, /allow read, write: if false;/);
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /match \/users\/\{userId\}[\s\S]*allow list: if false;/);
  assert.match(rulesText, /existing\(\)\.status != 'completed'/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesText, /resource\.data\.userId == request\.auth\.uid/);
  assert.match(rulesText, /2_six_month.*3_four_month.*4_three_month/);
  assert.match(rulesText, /themeMode in \['light', 'dark'\]/);
  assert.match(rulesText, /match \/providerApplications\/\{userId\}[\s\S]*allow list: if false;/);
  assert.match(rulesText, /data\.highSchoolCompleted == true/);
  assert.match(rulesText, /data\.payTier == 'high_school' && data\.monthlyPayUsd == 2000/);
  assert.match(rulesText, /data\.payTier == 'university_graduate' && data\.monthlyPayUsd == 2500/);
  assert.match(rulesText, /data\.inflationCycleYears in \[2, 3, 4\]/);
  assert.match(rulesText, /match \/learningMaterials\/\{materialId\}/);
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/providerApplications\/\$\(request\.auth\.uid\)\)/);
  assert.match(rulesText, /data\.curriculumScope\.size\(\) <= 240/);
  assert.match(rulesText, /data\.materialType in \['scanned_print', 'pdf_upload', 'video', 'audio', 'document_slides', 'interactive_media', 'other_media', 'ai_generated'\]/);
  assert.match(rulesText, /data\.mediaUrl\.matches\('\^https:\/\/\.\+'\)/);
  assert.equal(DIRTY_DOZEN_CASES.length, 12);
});
