import { Router } from 'express';

import * as scheduleController from '../controller/schedule';
import * as userController from '../controller/user';
import validateToken from '../core/middleware/validateToken';

// /users/me 라우터
const router = Router();

// ㅡㅡ 일정 ㅡㅡ
// GET  /users/me/schedules/:startTime/day
router.get(
    "/schedules/:startTime/day", 
    validateToken, 
    scheduleController.getDaySchedules
  );

// GET  /users/me/schedules/:startTime/weeks 
router.get(
  '/schedules/:startTime/weeks', 
  validateToken,
  scheduleController.getWeekSchedules
);

// POST /users/me/schedules
router.post(
  '/schedules',
  validateToken, 
  scheduleController.createSchedule      
);

// PUT /users/me/schedules/:scheduleId 
router.put(
  '/schedules/:scheduleId',
  validateToken,
  scheduleController.updateSchedule
);

// DELETE /users/me/schedules/:scheduleId 
router.delete(
  '/schedules/:scheduleId',
  validateToken,
  scheduleController.deleteSchedule
);

// ㅡㅡ 수업 ㅡㅡ
// GET /users/me/lectures
router.get(
  '/lectures',
  validateToken,   
  scheduleController.getLectures 
);

// POST /users/me/lectures
router.post(
  '/lectures',
  validateToken, 
  scheduleController.createLecture 
);

// GET /users/me/lectures/repeatDate
router.get(
  '/lectures/repeatDate',
  validateToken,
  scheduleController.getLectureRepeatDate
);

// PUT /users/me/lectures/repeatDate
router.put(
  '/lectures/repeatDate', 
  validateToken,
  scheduleController.updateAllLecturesRepeatDate
);

// POST /users/me/lectures/:lectureId
router.put(
  '/lectures/:lectureId', 
  validateToken,
  scheduleController.updateLecture
);

// DELETE /users/me/lectures/:lectureId
router.delete(
  '/lectures/:lectureId',
  validateToken,
  scheduleController.deleteLecture
);

// POST /users/me/lectures/bulk
router.post(
  '/lectures/bulk',
  validateToken,
  scheduleController.createLecturesBulk 
);

// ㅡㅡ 유저 ㅡㅡ
// GET /users/me
router.get(
  '/', 
  validateToken,
  userController.getUserProfile
);

// DELETE /users/me
router.delete(
  '/',
  validateToken, 
  userController.deleteUser 
);

// PUT /users/me
router.put(
  '/',
  validateToken, 
  userController.updateUser  
);

// ㅡㅡ 친구 ㅡㅡ
// GET /users/me/friends
router.get(
  '/friends',
  validateToken,
  userController.getUserFriends
);

// POST /users/me/friends
router.post(
  '/friends',
  validateToken,
  userController.addUserFriend
);

// DELETE /users/me/friends/:friendId
router.delete(
  '/friends/:friendId',
  validateToken,
  userController.removeUserFriend
);

// ㅡㅡ 그룹 ㅡㅡ
// GET /users/me/groups
router.get(
  '/groups',
  validateToken,
  userController.getUserGroups
);

export { router as usersMeRouter };