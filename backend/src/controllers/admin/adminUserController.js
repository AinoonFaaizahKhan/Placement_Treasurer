import * as adminUserService from '../../services/admin/adminUserService.js';

/*
LIST USERS
*/
export const listAllUsers = async (req, res, next) => {
  try {
    if (req.query.role === 'depts') {
      const depts = await adminUserService.listAllDeptsService(req.query.search);
      return res.status(200).json({ status: 'success', total: depts.length, data: depts });
    }

    const users = await adminUserService.listAllUsersService(req.query);
    res.status(200).json({ status: 'success', total: users.length, data: users });
  } catch (err) { next(err); }
};


/*
CREATE USER (SINGLE OR BULK)
*/
export const createUser = async (req, res, next) => {
  try {
    const { role, users, bulk = false } = req.body;

    if (bulk) {
      const results = await adminUserService.bulkCreateUsersService(role, users);
      return res.status(201).json({ status: 'success', results });
    }

    const { full_name, email, reg_no, batch_year, dept_code, employee_code, designation } = req.body;
    const result = await adminUserService.createSingleUserService({
      role, full_name, email, reg_no, batch_year, dept_code, employee_code, designation
    });
    res.status(201).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

/*
UPDATE USER
*/
export const updateUser = async (req, res, next) => {
  try {
    const { user_id } = req.params;
    const result = await adminUserService.updateUserService(user_id, req.body);
    res.status(200).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};

/*
DELETE USER
*/
export const deleteUser = async (req, res, next) => {
  try {
    const { email, bulk = false, batch, dept_code } = req.body;
    
    if (bulk) {
      await adminUserService.bulkDeleteStudentsService(batch, dept_code);
      return res.status(200).json({ status: 'success', message: 'Bulk deletion completed' });
    }

    await adminUserService.deleteSingleUserService(email);
    res.status(200).json({ status: 'success', message: 'User deleted successfully' });
  } catch (err) { next(err); }
};

/*
CREATE DEPT
*/
export const createDept = async (req, res, next) => {
  try {
    const result = await adminUserService.createDeptService(req.body);
    res.status(201).json({ status: 'success', data: result });
  } catch (err) { next(err); }
};
