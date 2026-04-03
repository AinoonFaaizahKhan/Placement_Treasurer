import bcrypt from 'bcryptjs';
import * as adminUserQueries from '../../queries/admin/adminUserQueries.js';

/*
LIST ALL USERS BY ROLE
*/
export const listAllUsersService = async (options) => {
  return await adminUserQueries.getAllUsersQuery(options);
};

/*
CREATE SINGLE USER
*/
export const createSingleUserService = async (userData) => {
  const { role, full_name, email, password = "defaultPassword@123" } = userData;
  
  // Check if user exists
  const existing = await adminUserQueries.getUserByEmail(email);
  if (existing) throw new Error("User with this email already exists");

  const password_hash = await bcrypt.hash(password, 10);
  const user_id = await adminUserQueries.createUserQuery({ full_name, email, password_hash, role });

  if (role === 'student') {
    const { reg_no, batch_year, dept_code } = userData;
    const dept_id = await adminUserQueries.getDeptIdByCode(dept_code);
    if (!dept_id) throw new Error(`Dept code ${dept_code} not found`);
    await adminUserQueries.createStudentProfileQuery({ user_id, dept_id, batch_year, reg_no });
  } else if (role === 'staff') {
    const { employee_code, designation, dept_code } = userData;
    const dept_id = await adminUserQueries.getDeptIdByCode(dept_code);
    if (!dept_id) throw new Error(`Dept code ${dept_code} not found`);
    await adminUserQueries.createStaffProfileQuery({ user_id, dept_id, employee_code, designation });
  } else if (role === 'admin') {
    await adminUserQueries.createAdminProfileQuery(user_id);
  }

  return { user_id, email, role };
};

/*
BULK CREATION SERVICE
*/
export const bulkCreateUsersService = async (role, usersList) => {
  const results = { success: 0, failed: 0, errors: [] };
  for (const user of usersList) {
    try {
      await createSingleUserService({ ...user, role });
      results.success++;
    } catch (err) {
      results.failed++;
      results.errors.push({ email: user.email, error: err.message });
    }
  }
  return results;
};

/*
UPDATE USER SERVICE
*/
export const updateUserService = async (user_id, updateData) => {
  const { full_name, email, role } = updateData;
  await adminUserQueries.updateUserBaseQuery(user_id, { full_name, email });

  if (role === 'student') {
    const { reg_no, batch_year, dept_code } = updateData;
    const dept_id = await adminUserQueries.getDeptIdByCode(dept_code);
    if (!dept_id) throw new Error("Invalid department code");
    await adminUserQueries.updateStudentProfileQuery(user_id, { reg_no, batch_year, dept_id });
  } else if (role === 'staff') {
    const { employee_code, designation, dept_code } = updateData;
    const dept_id = await adminUserQueries.getDeptIdByCode(dept_code);
    if (!dept_id) throw new Error("Invalid department code");
    await adminUserQueries.updateStaffProfileQuery(user_id, { employee_code, designation, dept_id });
  }
  return { user_id, status: "updated" };
};

/*
DELETE USER SERVICE
*/
export const deleteSingleUserService = async (email) => {
  const user = await adminUserQueries.getUserByEmail(email);
  if (!user) throw new Error("User not found");
  if (['admin', 'dept_head'].includes(user.role)) {
    throw new Error(`Cannot delete ${user.role} through this interface`);
  }
  return await adminUserQueries.deleteUserById(user.user_id);
};

export const bulkDeleteStudentsService = async (batch, dept_code) => {
  const dept_id = await adminUserQueries.getDeptIdByCode(dept_code);
  if (!dept_id) throw new Error("Invalid department code");
  return await adminUserQueries.deleteStudentsByBatchAndDept(batch, dept_id);
};

/*
CREATE DEPT
*/
export const createDeptService = async (deptData) => {
  const { dept_name, dept_code, head_email, password = "defaultHead@123" } = deptData;
  
  // 1. Create the Head User
  const password_hash = await bcrypt.hash(password, 10);
  const head_full_name = `Dept Head ${dept_code}`;
  const user_id = await adminUserQueries.createUserQuery({ full_name: head_full_name, email: head_email, password_hash, role: 'dept_head' });

  // 2. Create the Dept
  const deptResult = await adminUserQueries.createDeptQuery({ dept_name, dept_code, head_user_id: user_id });
  const dept_id = deptResult;


  // 3. Create Dept Head Profile
  await adminUserQueries.createDeptHeadProfileQuery({ user_id, dept_id });

  return { dept_id, dept_code, head_user_id: user_id };
};



export const listAllDeptsService = async (search) => {
  return await adminUserQueries.getAllDeptsQuery(search);
};


