// src/queries/profileQueries.js

/* =====================================================
   Private Profile Query (for /profile/me)
   Includes email + role
===================================================== */
// src/queries/profileQueries.js

export const GET_PRIVATE_PROFILE = `
SELECT
  u.user_id,
  u.full_name,
  u.email,
  u.role,

  /* Student Info */
  sp.reg_no,
  sp.batch_year,
  sp.global_rank,
  sp.total_score,
  COUNT(DISTINCT sprog.prog_id) AS programs_solved,

  /* Staff Info */
  st.employee_code,
  st.designation,

  /* Dept Info via direct links in profiles */
  COALESCE(d1.dept_code, d2.dept_code, d3.dept_code) as dept_code,
  COALESCE(d1.dept_name, d2.dept_name, d3.dept_name) as dept_name

FROM users u
LEFT JOIN student_profiles sp ON u.user_id = sp.user_id
LEFT JOIN staff_profiles st ON u.user_id = st.user_id
LEFT JOIN dept_head_profiles dh ON u.user_id = dh.user_id

/* Separate Joins for performance/reliability */
LEFT JOIN depts d1 ON sp.dept_id = d1.dept_id
LEFT JOIN depts d2 ON st.dept_id = d2.dept_id
LEFT JOIN depts d3 ON dh.dept_id = d3.dept_id

LEFT JOIN solved_programs sprog ON u.user_id = sprog.student_user_id

WHERE u.user_id = ?

GROUP BY
  u.user_id, u.full_name, u.email, u.role,
  sp.reg_no, sp.batch_year, sp.global_rank, sp.total_score,
  st.employee_code, st.designation,
  d1.dept_code, d1.dept_name,
  d2.dept_code, d2.dept_name,
  d3.dept_code, d3.dept_name
`;




/* =====================================================
   Public Profile Query (for /profile/:userId)
   Does NOT expose email
===================================================== */
export const GET_PUBLIC_PROFILE = `
SELECT
  u.user_id,
  u.full_name,

  sp.reg_no,
  sp.batch_year,
  sp.global_rank,
  sp.total_score,

  COUNT(DISTINCT sprog.prog_id) AS programs_solved

FROM users u

JOIN student_profiles sp
ON u.user_id = sp.user_id

LEFT JOIN solved_programs sprog
ON u.user_id = sprog.student_user_id

WHERE u.user_id = ?

GROUP BY
  u.user_id,
  u.full_name,
  sp.reg_no,
  sp.batch_year,
  sp.global_rank,
  sp.total_score
`;


/* =====================================================
   Recent Solved Programs Query
===================================================== */
export const GET_RECENT_SOLVES = `
  SELECT 
      p.prog_id,
      p.title,
      p.difficulty,
      sp.solved_at
  FROM solved_programs sp
  INNER JOIN programs p 
      ON p.prog_id = sp.prog_id
  WHERE sp.student_user_id = ?
  ORDER BY sp.solved_at DESC
  LIMIT 10
`;