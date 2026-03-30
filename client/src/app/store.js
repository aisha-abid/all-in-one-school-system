import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice"
import teacherReducer from "../features/teachers/TeacherSlice"
import studentReducer from "../features/students/StudentSlice";
import classSubjectsReducer from "../features/academics/Class"
import subjectSliceReducer from "../features/academics/subjectSlice";
import timeTableReducer from "../features/academics/TimeTableSlice"
import syllabusReducer from "../features/academics/SyllabusSlice"
import termReducer from "../features/academics/TermSlice"
import academicPlanReducer from "../features/academics/AcademicPlanSlice"
import FeeSliceReducer from "../features/payments/FeeSlice"
import classFeeReducer from "../features/payments/ClassFeeSlice"
import TeacherSalaryReducer from "../features/payments/TeacherSalarySlice"
import assessmentSliceReducer from "../features/AssessmentSlice"
import resultSliceReducer from "../features/academics/resultSlice"
import attendanceSliceReducer from "../features/AttendanceSlice"
import teacherAttendanceSliceReducer from "../features/teacherAttendanceSlice"
import salaryReducer from "../features/payments/salarySlice"
import stockReducer from "../features/stockSlice";
import { logout } from "../features/auth/authSlice";

import {persistReducer,persistStore} from "redux-persist";
import storage from "redux-persist/lib/storage";


 const appReducer=combineReducers({
            auth: authReducer,
            teachers:teacherReducer,
            students:studentReducer,
            classes:classSubjectsReducer,
            subjects:subjectSliceReducer,
            timeTable:timeTableReducer,
            syllabus:syllabusReducer,
            term:termReducer,
            academicPlan:academicPlanReducer,
            studentFee:FeeSliceReducer,
            classFee:classFeeReducer,
            teacherSalary:TeacherSalaryReducer,
            assessments:assessmentSliceReducer,
            result:resultSliceReducer,
            attendance:attendanceSliceReducer,
            teacherAttendance:teacherAttendanceSliceReducer,
            salary:salaryReducer,
            stock: stockReducer,
            
        });

const rootReducer = (state, action) => {
    if (action.type === logout.type) {
        state = undefined;
    }
    return appReducer(state, action);
};


    const persistConfig={
    key:"root",
    storage,
};
const persistedReducer=persistReducer(persistConfig,rootReducer)
export const store=configureStore(
    {
        reducer:persistedReducer,
        middleware:(getDefaultMiddleware)=>
            getDefaultMiddleware({
                serializableCheck:false,
            }),

    }
);

export const persistor =persistStore(store);
