import { createContext, useEffect, useState } from "react";

export const TeacherContext=createContext();

export const TeacherProvider=({children})=>{
const [teachers,setTeachers]=useState(()=>{
    const storedTeachers=localStorage.getItem("teachers");
    return storedTeachers? JSON.parse(storedTeachers):[];
});

useEffect(()=>{
    localStorage.setItem("teachers",JSON.stringify(teachers));
},[teachers])


const addTeacher=(newTeacher)=>{
setTeachers((prev)=>[...prev,newTeacher])
};

return (
     <TeacherContext.Provider value={{teachers,addTeacher}}>
        {children}
     </TeacherContext.Provider>
)
}