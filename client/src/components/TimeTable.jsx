import React, { useMemo, useState } from 'react';
import Button from './Button';
import { useDispatch } from 'react-redux';
import DeleteModal from './DeleteModal';
import { removeTimeTable } from '../features/timeTableThunk';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const subjectTone = (subjectName = '') => {
  const palettes = [
    'border-blue-100 bg-blue-50 text-blue-700',
    'border-emerald-100 bg-emerald-50 text-emerald-700',
    'border-amber-100 bg-amber-50 text-amber-700',
    'border-rose-100 bg-rose-50 text-rose-700',
    'border-violet-100 bg-violet-50 text-violet-700',
    'border-cyan-100 bg-cyan-50 text-cyan-700',
  ];

  const seed = [...String(subjectName)].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return palettes[seed % palettes.length];
};

const formatTimeRange = (start, end) => {
  if (!start || !end) return '--';
  return `${start} - ${end}`;
};

const TimeTable = ({
  selectedDay,
  selectedClass,
  onChangeClass,
  setEditItem,
  setOpenModal,
  timeTable,
  viewMode,
  onRefresh,
}) => {
  const [deleteItem, setDeleteItem] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const dispatch = useDispatch();

  const isAllClassesView = !selectedClass;

  const dayEntries = useMemo(() => {
    if (isAllClassesView) return [];
    return (timeTable || []).filter((item) => item.day === selectedDay);
  }, [isAllClassesView, selectedDay, timeTable]);

  const classSummary = useMemo(() => {
    if (isAllClassesView) return null;

    return {
      totalSlots: (timeTable || []).length,
      subjects: new Set((timeTable || []).map((item) => item.subjectName).filter(Boolean)).size,
      teachers: new Set((timeTable || []).map((item) => item.teacherName).filter(Boolean)).size,
      activeDays: new Set((timeTable || []).map((item) => item.day).filter(Boolean)).size,
    };
  }, [isAllClassesView, timeTable]);

  const openEdit = (item) => {
    setEditItem(item);
    setOpenModal(true);
  };

  const askDelete = (item) => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deleteItem?._id) return;
    await dispatch(removeTimeTable(deleteItem._id));
    setShowDeleteModal(false);
    setDeleteItem(null);
    onRefresh?.();
  };

  if (isAllClassesView) {
    return (
      <>
        <div className="hidden overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:block">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  {['Day', 'Class', 'Period', 'Subject', 'Teacher', 'Time', 'Room', 'Actions'].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-4 text-left text-xs font-bold uppercase tracking-[0.2em] text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(timeTable || []).map((item) => (
                  <tr key={item._id} className="transition hover:bg-primary/[0.03]">
                    <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.day}</td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-800">{item.className}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">Period {item.periodNumber}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${subjectTone(item.subjectName)}`}>
                        {item.subjectName}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.teacherName || '--'}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{formatTimeRange(item.startTime, item.endTime)}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{item.room || '--'}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button text="Open" size="sm" variant="ghost" onClick={() => onChangeClass(item.className)} />
                        <Button text="Edit" size="sm" variant="ghost" onClick={() => openEdit(item)} />
                        <Button text="Delete" size="sm" variant="highlight" onClick={() => askDelete(item)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:hidden">
          {(timeTable || []).map((item) => (
            <div key={item._id} className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.28em] text-gray-400">{item.day}</p>
                  <h4 className="mt-2 text-lg font-bold text-gray-800">{item.className}</h4>
                  <p className="mt-1 text-sm text-gray-500">{item.subjectName}</p>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                  Period {item.periodNumber}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-gray-50 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Teacher</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{item.teacherName || '--'}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Room</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{item.room || '--'}</p>
                </div>
                <div className="col-span-2 rounded-2xl bg-gray-50 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Time</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{formatTimeRange(item.startTime, item.endTime)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button text="Open Class" size="sm" variant="ghost" onClick={() => onChangeClass(item.className)} />
                <Button text="Edit" size="sm" variant="ghost" onClick={() => openEdit(item)} />
                <Button text="Delete" size="sm" variant="highlight" onClick={() => askDelete(item)} />
              </div>
            </div>
          ))}
        </div>

        {(!timeTable || timeTable.length === 0) && (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center shadow-sm">
            <p className="text-base font-semibold text-gray-700">No timetable entries found</p>
            <p className="mt-2 text-sm text-gray-500">Add a new slot or adjust the search and filters to see results.</p>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-gray-400">Selected Class</p>
              <h3 className="mt-2 text-2xl font-bold text-gray-900">{selectedClass}</h3>
              <p className="mt-1 text-sm text-gray-500">
                {classSummary?.totalSlots ?? 0} weekly slots, {classSummary?.subjects ?? 0} subjects, {classSummary?.teachers ?? 0} teachers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
              {dayEntries.length} slot{dayEntries.length === 1 ? '' : 's'} on {selectedDay}
            </span>
            <Button
              text="Add Slot"
              size="sm"
              variant="accent"
              onClick={() => {
                setEditItem(null);
                setOpenModal(true);
              }}
            />
            <Button text="Back to All Classes" size="sm" variant="ghost" onClick={() => onChangeClass('')} />
          </div>
        </div>
      </div>

      {viewMode === 'week' ? (
        <div className="hidden overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:block">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  {['Day', 'Period', 'Subject', 'Teacher', 'Time', 'Room', 'Actions'].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-4 text-left text-xs font-bold uppercase tracking-[0.2em] text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(timeTable || []).map((item) => (
                  <tr key={item._id} className={`transition hover:bg-primary/[0.03] ${item.day === selectedDay ? 'bg-primary/[0.02]' : ''}`}>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-700">{item.day}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">Period {item.periodNumber}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${subjectTone(item.subjectName)}`}>
                        {item.subjectName}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700">{item.teacherName || '--'}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{formatTimeRange(item.startTime, item.endTime)}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{item.room || '--'}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button text="Edit" size="sm" variant="ghost" onClick={() => openEdit(item)} />
                        <Button text="Delete" size="sm" variant="highlight" onClick={() => askDelete(item)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {viewMode === 'day' ? (
        <div className="hidden overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:block">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  {['Period', 'Subject', 'Teacher', 'Time', 'Room', 'Actions'].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-4 text-left text-xs font-bold uppercase tracking-[0.2em] text-gray-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dayEntries.length > 0 ? (
                  dayEntries.map((item) => (
                    <tr key={item._id} className="transition hover:bg-primary/[0.03]">
                      <td className="px-4 py-4 text-sm text-gray-600">Period {item.periodNumber}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${subjectTone(item.subjectName)}`}>
                          {item.subjectName}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-700">{item.teacherName || '--'}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{formatTimeRange(item.startTime, item.endTime)}</td>
                      <td className="px-4 py-4 text-sm text-gray-600">{item.room || '--'}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button text="Edit" size="sm" variant="ghost" onClick={() => openEdit(item)} />
                          <Button text="Delete" size="sm" variant="highlight" onClick={() => askDelete(item)} />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <p className="text-base font-semibold text-gray-700">No slots for {selectedDay}</p>
                      <p className="mt-2 text-sm text-gray-500">Add a new slot to build the timetable for this day.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <div className={`grid grid-cols-1 gap-4 lg:hidden`}>
        {((viewMode === 'day' ? dayEntries : timeTable) || []).length > 0 ? (
          (viewMode === 'day' ? dayEntries : timeTable).map((item) => (
            <div key={item._id} className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.28em] text-gray-400">
                    {viewMode === 'day' ? selectedDay : item.day}
                  </p>
                  <h4 className="mt-2 text-lg font-bold text-gray-800">{item.subjectName}</h4>
                  <p className="mt-1 text-sm text-gray-500">{item.teacherName || '--'}</p>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${subjectTone(item.subjectName)}`}>
                  Period {item.periodNumber}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-gray-50 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Time</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{formatTimeRange(item.startTime, item.endTime)}</p>
                </div>
                <div className="rounded-2xl bg-gray-50 px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Room</p>
                  <p className="mt-1 text-sm font-semibold text-gray-700">{item.room || '--'}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button text="Edit" size="sm" variant="ghost" onClick={() => openEdit(item)} />
                <Button text="Delete" size="sm" variant="highlight" onClick={() => askDelete(item)} />
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center shadow-sm">
            <p className="text-base font-semibold text-gray-700">
              {viewMode === 'day' ? `No slots for ${selectedDay}` : 'No weekly timetable found'}
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {viewMode === 'day'
                ? 'Add a new slot to build the timetable for this day.'
                : 'No slots have been created for this class yet.'}
            </p>
          </div>
        )}
      </div>

      {showDeleteModal && (
        <DeleteModal
          isOpen={showDeleteModal}
          message={`Are you sure you want to delete period ${deleteItem?.periodNumber} for ${deleteItem?.subjectName}?`}
          onClose={() => {
            setShowDeleteModal(false);
            setDeleteItem(null);
          }}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
};

export default TimeTable;
