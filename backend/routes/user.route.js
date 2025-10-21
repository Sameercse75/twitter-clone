import express from "express";
import protectRoute from '../middleware/protectRoute.js'
import { getProfile , followUnfollowUser , suggestUnsuggest ,updateUser } from "../controllers/user.controller.js";

const router = express.Router();

router.get('/profile/:username',protectRoute,getProfile)
router.post('/follow/:id',protectRoute, followUnfollowUser)
router.get('/suggested',protectRoute, suggestUnsuggest)
router.post('/update' , protectRoute , updateUser)
 
export default router;
