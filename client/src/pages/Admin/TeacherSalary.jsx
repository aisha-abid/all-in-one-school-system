import React, { useEffect, useMemo, useState } from "react";
import HeadingNav from "../../components/HeadingNav";
import MonthSelect from "../../components/MonthSelect";
import Table from "../../components/Table";
import Button from "../../components/Button";
import { useDispatch, useSelector } from "react-redux";
import {
  createSalary,
  fetchSalaries,
  updatesalaryDetails,
} from "../../features/salaryThunk";
import { fetchTeachers } from "../../features/teacherThunk";
import { fetchSubjects } from "../../features/subjectThunk";
import { getTeacherOptionLabel } from "../../utils/teacherOptionLabel";

const monthsList = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const TeacherSalary = () => {
  const dispatch = useDispatch();

  const currentYear = new Date().getFullYear();
  const [month, setMonth] = useState("January");
  const [year, setYear] = useState(currentYear);
  const yearOptions = Array.from({ length: 8 }, (_, idx) => currentYear - 2 + idx);

  const [baseSalary, setBaseSalary] = useState("");
  const [deductions, setDeductions] = useState("");
  const [bonus, setBonus] = useState("");
  const [salaryStatus, setSalaryStatus] = useState("Unpaid");

  const [showEditModal, setShowEditModal] = useState(false);
  const [showSalaryModal, setShowSalaryModal] = useState(false);

  const [editingRow, setEditingRow] = useState(null);
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const salaryList = useSelector((state) => state.salary.list);
  const teachers = useSelector((state) => state.teachers.list);
  const subjectsByClass = useSelector((state) => state.subjects.subjectsByClass);

  useEffect(() => {
    dispatch(fetchTeachers());
    dispatch(fetchSubjects());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchSalaries({ year }));
  }, [dispatch, year]);

  useEffect(() => {
    if (editingRow) {
      setBaseSalary(editingRow.baseSalary || 0);
      setBonus(editingRow.bonus || 0);
      setDeductions(editingRow.deductions || 0);
      setSalaryStatus(editingRow.status || "Unpaid");
    }
  }, [editingRow]);

  const resetSalaryForm = () => {
    setSelectedTeacher("");
    setEditingRow(null);
    setBaseSalary("");
    setDeductions("");
    setBonus("");
    setSalaryStatus("Unpaid");
  };

  const openSalaryModal = async () => {
    resetSalaryForm();
    await dispatch(fetchTeachers());
    setShowSalaryModal(true);
  };

  const closeSalaryModal = () => {
    setShowSalaryModal(false);
    resetSalaryForm();
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    resetSalaryForm();
  };

  const mergedSalaryList = useMemo(() => {
    return teachers.map((teacher) => {
      const existingSalary = salaryList.find(
        (s) =>
          String(s.staffId) === String(teacher._id) &&
          s.month === month &&
          Number(s.year) === Number(year)
      );

      const latestYearlySalary = salaryList.find(
        (s) =>
          String(s.staffId) === String(teacher._id) &&
          Number(s.year) === Number(year)
      );

      if (existingSalary) {
        return {
          ...existingSalary,
          staffName: teacher.teacherName,
          netSalary:
            Number(existingSalary.baseSalary || 0) +
            Number(existingSalary.bonus || 0) -
            Number(existingSalary.deductions || 0),
        };
      }

      return {
        _id: teacher._id,
        staffId: teacher._id,
        staffName: teacher.teacherName,
        baseSalary: Number(latestYearlySalary?.baseSalary || 0),
        deductions: Number(latestYearlySalary?.deductions || 0),
        bonus: Number(latestYearlySalary?.bonus || 0),
        netSalary:
          Number(latestYearlySalary?.baseSalary || 0) +
          Number(latestYearlySalary?.bonus || 0) -
          Number(latestYearlySalary?.deductions || 0),
        month,
        year,
        status: "Unpaid",
        isNew: true,
      };
    });
  }, [teachers, salaryList, month, year]);

  const summary = useMemo(() => {
    const total = mergedSalaryList.reduce((sum, s) => sum + Number(s.netSalary || 0), 0);
    const paid = mergedSalaryList
      .filter((s) => s.status === "Paid")
      .reduce((sum, s) => sum + Number(s.netSalary || 0), 0);

    return {
      total,
      paid,
      unpaid: total - paid,
    };
  }, [mergedSalaryList]);

  const handleSaveSalary = async () => {
    if (!selectedTeacher || !baseSalary) {
      alert("Please select teacher and enter salary");
      return;
    }

    try {
      for (const m of monthsList) {
        await dispatch(
          createSalary({
            staffId: selectedTeacher._id,
            staffName: selectedTeacher.teacherName,
            baseSalary: Number(baseSalary),
            deductions: Number(deductions) || 0,
            bonus: Number(bonus) || 0,
            month: m,
            year,
          })
        ).unwrap();
      }

      await dispatch(fetchSalaries({ year }));
      closeSalaryModal();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSalary = async () => {
    try {
      await dispatch(
        updatesalaryDetails({
          id: editingRow._id,
          baseSalary: Number(baseSalary),
          deductions: Number(deductions),
          bonus: Number(bonus),
          status: salaryStatus,
        })
      ).unwrap();

      dispatch(fetchSalaries({ year }));
      closeEditModal();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { header: "Teacher", accessor: "staffName" },
    { header: "Month", accessor: "month" },
    { header: "Base Salary", accessor: "baseSalary" },
    { header: "Deductions", accessor: "deductions" },
    { header: "Bonus", accessor: "bonus" },
    { header: "Net Salary", accessor: "netSalary" },
    { header: "Status", accessor: "status" },
    {
      header: "Action",
      accessor: (row) => (
        <div className="flex gap-2">
          {row.status === "Paid" ? (
            <Button
              text="Edit"
              onClick={() => {
                setEditingRow(row);
                setShowEditModal(true);
              }}
            />
          ) : (
            <Button
              text="Add"
              onClick={() => {
                setEditingRow(row);
                setShowEditModal(true);
              }}
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4 p-4">
      <HeadingNav text="Teacher Salary" />

      <div className="flex flex-wrap gap-2 items-center">
        <MonthSelect
          month={month}
          onMonthChange={setMonth}
          year={year}
          onYearChange={setYear}
          useMonthNames
        />
        <Button text="Set Salary" onClick={openSalaryModal} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white shadow rounded-xl p-4">
          <p>Total Expense</p>
          <h2 className="text-xl font-bold">Rs {summary.total}</h2>
        </div>
        <div className="bg-white shadow rounded-xl p-4">
          <p>Paid</p>
          <h2 className="text-xl font-bold text-green-600">Rs {summary.paid}</h2>
        </div>
        <div className="bg-white shadow rounded-xl p-4">
          <p>Pending</p>
          <h2 className="text-xl font-bold text-red-600">Rs {summary.unpaid}</h2>
        </div>
      </div>

      <Table columns={columns} data={mergedSalaryList} />

      {showSalaryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-5 rounded w-[400px]">
            <h2 className="font-bold mb-3">Set Yearly Salary</h2>

            <select
              className="border p-2 w-full"
              value={selectedTeacher?._id || ""}
              onChange={(e) => {
                const teacher = teachers.find((t) => t._id === e.target.value);
                setSelectedTeacher(teacher);
              }}
            >
              <option value="">Select Teacher</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>{getTeacherOptionLabel(t, subjectsByClass)}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Base Salary"
              className="border p-2 w-full mt-2"
              value={baseSalary}
              onChange={(e) => setBaseSalary(e.target.value)}
            />

            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Deductions</label>
              <input
                type="number"
                placeholder="Enter deductions (optional)"
                className="border p-2 w-full"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
              />
            </div>

            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Bonus</label>
              <input
                type="number"
                placeholder="Enter bonus (optional)"
                className="border p-2 w-full"
                value={bonus}
                onChange={(e) => setBonus(e.target.value)}
              />
            </div>

            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Year</label>
              <select
                className="border p-2 w-full"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button text="Cancel" onClick={closeSalaryModal} />
              <Button text="Save" onClick={handleSaveSalary} />
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white p-5 rounded w-[400px]">
            <h2 className="font-bold mb-3">
              {editingRow?.status === "Paid" ? "Edit Salary" : "Add Salary"}
            </h2>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Base Salary</label>
              <input
                type="number"
                className="border p-2 w-full"
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
              />
            </div>
            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Deductions</label>
              <input
                type="number"
                className="border p-2 w-full"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
              />
            </div>
            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Bonus</label>
              <input
                type="number"
                className="border p-2 w-full"
                value={bonus}
                onChange={(e) => setBonus(e.target.value)}
              />
            </div>
            <div className="mt-2">
              <label className="block text-sm text-gray-600 mb-1">Status</label>
              <select
                className="border p-2 w-full"
                value={salaryStatus}
                onChange={(e) => setSalaryStatus(e.target.value)}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button text="Cancel" onClick={closeEditModal} />
              <Button
                text={editingRow?.status === "Paid" ? "Update" : "Save"}
                onClick={async () => {
                  try {
                    if (editingRow?.isNew) {
                      const created = await dispatch(
                        createSalary({
                          staffId: editingRow.staffId,
                          staffName: editingRow.staffName,
                          month,
                          year,
                          baseSalary: Number(baseSalary) || 0,
                          deductions: Number(deductions) || 0,
                          bonus: Number(bonus) || 0,
                        })
                      ).unwrap();

                      await dispatch(
                        updatesalaryDetails({
                          id: created._id,
                          baseSalary: Number(baseSalary) || 0,
                          deductions: Number(deductions) || 0,
                          bonus: Number(bonus) || 0,
                          status: salaryStatus,
                        })
                      ).unwrap();

                      await dispatch(fetchSalaries({ year }));
                      closeEditModal();
                    } else {
                      await handleUpdateSalary();
                    }
                  } catch (err) {
                    console.error(err);
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherSalary;
