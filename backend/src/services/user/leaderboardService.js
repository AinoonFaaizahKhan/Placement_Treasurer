// src/services/leaderboardService.js

import { 
  getTotalStudents, 
  getLeaderboardStudents, 
  getTopStudents,
  getAvailableBatches 
} from "../../queries/user/leaderboardQueries.js";


/**
 * Fetch leaderboard with pagination and optional filters
 */
export const fetchLeaderboard = async ({ page, limit, batch, dept }) => {

  page = Number(page);
  limit = Number(limit);

  if (!page || page < 1) page = 1;
  if (!limit || limit < 1) limit = 10;

  const offset = (page - 1) * limit;

  const [totalStudents, students, availableBatches] = await Promise.all([
    getTotalStudents({ batch, deptId: dept }),
    getLeaderboardStudents({ limit, offset, batch, deptId: dept }),
    getAvailableBatches()
  ]);

  const totalPages = Math.ceil(totalStudents / limit);

  return {
    totalStudents,
    totalPages,
    availableBatches,
    students
  };
};



/**
 * Fetch Top N students globally
 */
export const fetchTopStudents = async (limit) => {
  const students = await getTopStudents(limit);
  return students;
};