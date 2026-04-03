import axiosInstance from './axiosInstance.js';

export const getLeaderboardAPI = async ({ page = 1, limit = 10, batch, dept }) => {
  const res = await axiosInstance.get('/leaderboard', {
    params: { page, limit, batch, dept },
  });
  return res.data;
};

export const getTopStudentsAPI = async (limit = 10) => {
  const res = await axiosInstance.get('/leaderboard/top', {
    params: { limit },
  });
  return res.data;
};
