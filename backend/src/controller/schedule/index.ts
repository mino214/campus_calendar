// schedule 관련 controller 메소드들을 한 곳에 모아놓은 index 파일.
// 이러면 routes 에서 import * as scheduleController from "~~~/controller/schedule"  선언후
// scheduleController.createSchedule 바로 쓸 수 있음

export * from "./getSchedules";
export * from "./createSchedule";
export * from "./updateSchedule";
export * from "./deleteSchedule";

export * from "./getFriendSchedules";

export * from "./group/getGroupSchedules";
export * from "./group/getScheduleParticipants";
export * from "./group/createGroupSchedule";
export * from "./group/updateGroupSchedule";
export * from "./group/deleteGroupSchedule";

export * from "./lecture/getLectures";
export * from "./lecture/createLecture";
export * from "./lecture/updateLecture";
export * from "./lecture/deleteLecture";
export * from "./lecture/getLectureRepeatDate";
export * from "./lecture/updateAllLecturesRepeatDate";
export * from "./lecture/createLecturesBulk";