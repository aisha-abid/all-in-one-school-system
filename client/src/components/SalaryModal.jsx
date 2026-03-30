import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { setSalary } from '../features/payments/TeacherSalarySlice';
import Button from './Button';

const SalaryModal = ({isOpen, onClose}) => {
    const dispatch=useDispatch();

    const teachers=useSelector(state=>state.teachers.list);
    const salaries=useSelector(state=>state.teacherSalary?.list || []);
    const classes=useSelector(state=>state.classSubjects.classes);
    

    const [form,setForm]=useState({
    teacherId: "",
    teacherName: "",
    month: "",
    basic: "",
    bonus: "",
    deduction: "",
    status: "Unpaid",
    });

    const selectedSalary=salaries.find(
        s=> s.teacherId === form.teacherId && s.month === form.month
    );
    useEffect(()=>{
        if(selectedSalary && selectedSalary.teacherId !== form.teacherId){
            setForm(selectedSalary);
        }
    },[selectedSalary])

    const handleTeacherIncharge=e=>{
        const teacherId=Number(e.target.value);
        const teacher=teachers.find(t=>t.id === teacherId);
        if(!teacher) return;

        const classObj=classes.find(
            c=>Number(c.id)===Number(teacher.inchargeOf)
        );

        setForm(prev=> ({
            ...prev,
            teacherId:teacher.id,
            teacherName:teacher.teacherName,
        }));
    };

    const assignedClasses = form.teacherName
  ? classes.filter(cls =>
      cls.incharge === form.teacherName ||
      cls.subjects?.some(sub => sub.teacher === form.teacherName)
    )
  : [];


    const netSalary=
    Number(form.basic || 0) +
    Number(form.bonus || 0) -
    Number(form.deduction || 0);

    const handleSubmit=()=>{
        dispatch(
            setSalary({
                ...form,
                classNames: assignedClasses.map(cls => cls.name), 
                netSalary,
            })
        );
        onClose();
    };
    if(!isOpen) return null;

  return (
     <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white p-5 w-[420px] rounded-md flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
            {selectedSalary?"Update Salary Status":"SetSalary"}
        </h2>
          {/* Teacher Select */}
        <select onChange={handleTeacherIncharge} className="border p-2">
          <option>Select Teacher</option>
          {teachers.map(t => (
            <option key={t.id} value={t.id}>{t.teacherName}</option>
          ))}
        </select>

        {/* Auto filled */}

         <div className="border p-3 rounded bg-gray-50 text-sm">
  <span className="font-semibold">Assigned Classes:</span>

  {assignedClasses.length > 0 ? (
    <div className="mt-1 flex flex-wrap gap-2">
      {assignedClasses.map(cls => (
        <span
          key={cls.id}
          className="px-2 py-1 bg-primary/10 text-primary rounded"
        >
          Class {cls.name}
        </span>
      ))}
    </div>
  ) : (
    <p className="text-gray-400 mt-1">Not assigned to any class</p>
  )}
</div>


         {/* Month */}
        <input
          type="month"
          value={form.month}
          onChange={e => setForm({ ...form, month: e.target.value })}
          className="border p-2"
          disabled={selectedSalary}
        />

        {/* Salary Fields */}
        {!selectedSalary && (
            <>
            <input
            placeholder='Basic Salary'
            onChange={(e)=>setForm({...form,basic:e.target.value})}
            className='border p-2'/>

            <input
            placeholder='Bonus'
            onChange={(e)=>setForm({...form,bonus:e.target.value})}
            className="border p-2"/>

            <input
            placeholder='Deduction'
            onChange={(e)=>setForm({...form,deduction:e.target.value})}
            className='border p-2' />

            <input
            value={netSalary}
            readOnly
            placeholder='Net Salary'
            className='border p-2 bg-gray-100'/>
            </>
        )}

        {/* Status */}
        {selectedSalary && (
            <select
            value={form.status}
            onChange={(e)=>setForm({...form,status:e.target.value})}
            className='border p-2'>
             <option value="Paid">Paid</option>
             <option value="Unpaid">Unpaid</option>
            </select>
        )}
        <div className="flex justify-end gap-2">
            <Button onClick={onClose} text="Cancel" variant='secondary'/>
            <Button onClick={handleSubmit}
            text={selectedSalary?"Update":"Save"}/>
        </div>


        </div>
        </div>

  )
}

export default SalaryModal