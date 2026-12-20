import { MiniCourse } from '../../types/game';
import { DS_ML_COURSES } from './dsMlCourses';
import { TOOLS_COURSES } from './toolsCourses';

export const MINI_COURSES: MiniCourse[] = [...DS_ML_COURSES, ...TOOLS_COURSES];

export const TOTAL_LESSONS_COUNT = MINI_COURSES.reduce(
  (sum, course) => sum + course.lessons.length,
  0
);
