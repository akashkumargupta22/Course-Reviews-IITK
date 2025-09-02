export type Id = string;

export type Aspects = {
  teaching: number;
  grading: number;
  assignments: number;
  difficulty: number;
};

export interface Rating {
  _id: Id;
  courseId: Id;
  professorId?: Id;
  aspects: Aspects;
  overall: number;
  comment?: string;
  createdAt: string;
}

export interface Professor {
  _id: Id;
  displayName: string;
  slug?: string;
  avgOverall?: number;
  ratingCount?: number;
}

export interface Course {
  _id: Id;
  code: string;
  name: string;
  branch: string;
  avgOverall?: number;
  ratingCount?: number;
  professors?: Professor[];
}

export interface CoursesListResp {
  data: Course[];
  page: number;
  limit: number;
}

export interface CourseDetailResp {
  course: Course;
  professors: Professor[];
}

export interface CourseRatingsResp {
  items: Rating[];
  total: number;
  page: number;
  limit: number;
}

export interface ProfessorsListResp {
  data: Professor[];
  page: number;
  limit: number;
}

export interface ProfessorDetailResp {
  professor: Professor;
  recentRatings: Rating[];
  ratingCount: number;
}