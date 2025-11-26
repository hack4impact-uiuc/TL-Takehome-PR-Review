export interface Teacher {
  name: string;
  email: string;
  _id?: string;
}

export interface Course {
  name: string;
  teacher: string;
  enrollments: number;
  description: string;
}

export interface TeacherCourse {
  name: string;
  email: string;
  teacherId: string;
  totalEnrollments: number;
  courses: [string];
}

export interface DetailedCourse {
  _id: string;
  name: string;
  teacherInfo: Teacher;
  enrollments: number;
  description: string;
}
