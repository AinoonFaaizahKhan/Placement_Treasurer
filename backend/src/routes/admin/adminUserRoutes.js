import express from 'express';
import * as adminUserController from '../../controllers/admin/adminUserController.js';
import { protect } from '../../middleware/authMiddleware.js';
import { restrictTo } from '../../middleware/roleMiddleware.js';


const router = express.Router();

router.use(protect);
router.use(restrictTo('admin'));

router.get('/users', adminUserController.listAllUsers);
router.post('/users', adminUserController.createUser);
router.put('/users/:user_id', adminUserController.updateUser);
router.delete('/users', adminUserController.deleteUser);
router.post('/depts', adminUserController.createDept);

export default router;
