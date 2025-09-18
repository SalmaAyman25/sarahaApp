import {Router} from 'express';
import {profileImage, hardDelete, restoreAccount, shareProfile, softDelete, updateBasicInfo } from './user_services.js';
import { allowTo, auth } from '../../DB/middleware/auth_middleware.js';
import { getUserSchema, updateBasicInfoSchema } from './user_validation.js';
import { validation } from "../../DB/middleware/validation_middleware.js";
import { uploadFile } from '../utils/multer/multer.js';

const router=Router()

router.patch("/update",validation(updateBasicInfoSchema),updateBasicInfo)
router.get("/share",auth(),shareProfile)
router.patch("/softdelete/:id",auth(),allowTo('admin','user'),softDelete)
router.patch("/restore/:id",auth(),allowTo("admin",'user'),restoreAccount)
router.delete("/delete",auth(),hardDelete)

router.patch('/update-basic-info',validation(updateBasicInfoSchema),auth(),updateBasicInfo)
router.patch('/profile-image',auth(),uploadFile('profile-images').single('profileImage'),profileImage)
export default router