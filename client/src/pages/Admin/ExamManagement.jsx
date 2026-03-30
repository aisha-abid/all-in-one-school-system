import React, { useState } from 'react'
import HeadingNav from '../../components/HeadingNav'
import Button from '../../components/Button'
import ClassSelect from '../../components/ClassSelect'
import Search from '../../components/Search'
import Table from '../../components/Table'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const ExamManagement = () => {
  const navigate=useNavigate();
  const user = useSelector(state => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";
  const [selectedClass,setSelectedClass]=useState("");
  const classes=useSelector(state=>state.classes.classes);
  console.log(classes,"Classes");
  const data=selectedClass
  ? classes.filter(c=> c.name === selectedClass)
  : classes;

   const columns=[
     {header: "Class Name", accessor:"name"},
     {header:"Total Subjects",accessor:"totalSubjects"},
     {header:"Action",
       accessor:(row)=>(
        <Button text="View"
        variant='primary'
        onClick={()=>navigate(`${basePath}/exam/${row._id}`)}/>
       )}
    ];
  return (
    <div className="flex flex-col gap-3">
      <HeadingNav text="Exam Management" />
      <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Search
               />
              <ClassSelect 
               selectedClass={selectedClass} 
              onClassChange={setSelectedClass}/>
            </div>

            
          </div>
            <Table columns={columns} data={data} />
      </div>
  )
}

export default ExamManagement
