
// Shared types for the Ultra Pro Exam Portal application

export type View = 'HOME' | 'ADMIN_LOGIN' | 'STUDENT_LOGIN' | 'ADMIN_DASHBOARD' | 'EXAM_HALL' | 'RESULT_VIEW' | 'DEV_INFO';

export interface Question {
  id: string;
  subject: string;
  text: string;
  options: string[];
  correctAnswer: string;
  points: number;
}

export interface ExamResult {
  id: string;
  studentName: string;
  subject: string;
  score: number;
  totalPoints: number;
  date: string;
  timestamp: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}
