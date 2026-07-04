export type StudentStatus = 'Active' | 'Completed' | 'Inactive';

export interface Student {
  id: string; // NGO Student ID, e.g. SRS-2026-0001
  name: string;
  parentDetails: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string; // YYYY-MM-DD
  address: string;
  contact: string;
  qualification: string;
  emergencyContact: string;
  joiningDate: string; // YYYY-MM-DD
  remarks: string;
  photo: string; // Base64 Data URL or public path
  course: string;
  status: StudentStatus;
}

export type AttendanceStatus = 'Present' | 'Absent';

export interface AttendanceRecord {
  id: string; // CourseName-Date-StudentId
  studentId: string;
  studentName?: string;
  course: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

export interface ExamRecord {
  id: string;
  studentId: string;
  studentName: string;
  examTitle: string;
  course: string;
  subject: string;
  marksObtained: number;
  totalMarks: number;
  examDate: string; // YYYY-MM-DD
  grade: string;
}

export interface NGOEvent {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  location: string;
  category: string;
  description: string;
  coverImage: string; // Base64 or path
  images: string[]; // List of Base64 or paths
}

export interface SystemStats {
  totalStudents: number;
  activeStudents: number;
  completedStudents: number;
  inactiveStudents: number;
  totalCourses: number;
  todayAttendancePercentage: number;
  totalExamsConducted: number;
  certificatesIssued: number;
  totalEvents: number;
}

export const COURSES = [
  "Computer Applications",
  "Stitching & Tailoring",
  "Beauty Culture",
  "English Speaking",
  "Basic Literacy"
];

export const EVENT_CATEGORIES = [
  "Education",
  "Skill Development",
  "Community Service",
  "Cultural Festivals",
  "Celebrations"
];
