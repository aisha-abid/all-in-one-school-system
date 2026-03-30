import React, { useEffect, useMemo, useState } from 'react';
import HeadingNav from '../components/HeadingNav';
import DayTabs from '../components/DayTabs';
import TimeTable from '../components/TimeTable';
import Button from '../components/Button';
import TimeTableModal from '../components/TimeTableModal';
import Search from '../components/Search';
import { useDispatch, useSelector } from 'react-redux';
import { createTimeTable, editTimeTable, fetchTimeTables } from '../features/timeTableThunk';
import { fetchClasses } from '../features/classThunks';
import { fetchSubjects } from '../features/subjectThunk';
import { fetchTeachers } from '../features/teacherThunk';

const DAY_ORDER = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
};

const compareClassNames = (a = '', b = '') =>
  String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });

const TimeTableModule = () => {
  const dispatch = useDispatch();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedClass, setSelectedClass] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('week');
  const [editItem, setEditItem] = useState(null);
  const [openModal, setOpenModal] = useState(false);

  const timeTable = useSelector((state) => state.timeTable?.list || []);
  const classList = useSelector((state) => state.classes.classes || []);

  useEffect(() => {
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
    dispatch(fetchTeachers());
    dispatch(fetchTimeTables({}));
  }, [dispatch]);

  const classOptions = useMemo(
    () => classList.map((cls) => cls.name).filter(Boolean),
    [classList]
  );

  const filteredTimeTable = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return timeTable.filter((item) => {
      const matchesClass = !selectedClass || item.className === selectedClass;
      if (!matchesClass) return false;

      if (!term) return true;

      return [
        item.className,
        item.subjectName,
        item.teacherName,
        item.room,
        item.day,
        String(item.periodNumber || ''),
      ]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [searchTerm, selectedClass, timeTable]);

  const groupedClasses = useMemo(() => {
    const grouped = {};

    filteredTimeTable.forEach((item) => {
      if (!grouped[item.className]) {
        grouped[item.className] = {
          className: item.className,
          entries: [],
          subjects: new Set(),
          teachers: new Set(),
          rooms: new Set(),
          days: new Set(),
        };
      }

      grouped[item.className].entries.push(item);
      grouped[item.className].subjects.add(item.subjectName);
      grouped[item.className].teachers.add(item.teacherName);
      grouped[item.className].rooms.add(item.room);
      grouped[item.className].days.add(item.day);
    });

    return Object.values(grouped)
      .map((group) => ({
        className: group.className,
        entries: group.entries.sort((a, b) => {
          if (a.day === b.day) return Number(a.periodNumber) - Number(b.periodNumber);
          return (DAY_ORDER[a.day] ?? 99) - (DAY_ORDER[b.day] ?? 99);
        }),
        totalPeriods: group.entries.length,
        subjects: Array.from(group.subjects),
        teachers: Array.from(group.teachers),
        rooms: Array.from(group.rooms),
        activeDays: Array.from(group.days),
      }))
      .sort((a, b) => compareClassNames(a.className, b.className));
  }, [filteredTimeTable]);

  const selectedClassEntries = useMemo(
    () =>
      filteredTimeTable
      .filter((item) => !selectedClass || item.className === selectedClass)
      .sort((a, b) => {
        if (a.day === b.day) return Number(a.periodNumber) - Number(b.periodNumber);
        return (DAY_ORDER[a.day] ?? 99) - (DAY_ORDER[b.day] ?? 99);
      }),
    [filteredTimeTable, selectedClass]
  );

  const allClassEntries = useMemo(
    () =>
      [...filteredTimeTable].sort((a, b) => {
        if (a.day === b.day) {
          if (a.className === b.className) return Number(a.periodNumber) - Number(b.periodNumber);
          return compareClassNames(a.className, b.className);
        }
        return (DAY_ORDER[a.day] ?? 99) - (DAY_ORDER[b.day] ?? 99);
      }),
    [filteredTimeTable]
  );

  const summary = useMemo(() => {
    const activeEntries = selectedClass ? selectedClassEntries : filteredTimeTable;

    return {
      totalClasses: selectedClass ? 1 : groupedClasses.length,
      totalPeriods: activeEntries.length,
      uniqueTeachers: new Set(activeEntries.map((item) => item.teacherName).filter(Boolean)).size,
      activeRooms: new Set(activeEntries.map((item) => item.room).filter(Boolean)).size,
    };
  }, [filteredTimeTable, groupedClasses.length, selectedClass, selectedClassEntries]);

  const handleRefresh = () => {
    dispatch(fetchTimeTables({}));
  };

  const handleAddTimeTable = async (data) => {
    try {
      await dispatch(createTimeTable(data)).unwrap();
      setOpenModal(false);
      handleRefresh();
    } catch (_) {}
  };

  const handleUpdateTimeTable = async (data) => {
    try {
      await dispatch(editTimeTable({ id: data._id, data })).unwrap();
      setOpenModal(false);
      setEditItem(null);
      handleRefresh();
    } catch (_) {}
  };

  const pageDescription = selectedClass
    ? `Review ${selectedClass}'s weekly timetable, day-wise details, and quick actions.`
    : 'Browse all class schedules in a single table, then open any class for focused timetable management.';

  return (
    <div className="flex flex-col gap-5">
      <HeadingNav text="Timetable" />

      <div className="rounded-[28px] border border-primary/10 bg-gradient-to-r from-primary via-secondary to-primary p-5 text-white shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-white/70">Weekly Planner</p>
            <h2 className="mt-2 text-2xl font-bold">Manage the class routine in a clear and fast workflow</h2>
            <p className="mt-2 text-sm text-white/80">{pageDescription}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {selectedClass && (
              <Button
                text="Back to All Classes"
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedClass('');
                  setViewMode('week');
                }}
              />
            )}
            <Button
              text={editItem ? 'Update Slot' : 'Add Timetable'}
              variant="accent"
              size="sm"
              onClick={() => {
                setEditItem(null);
                setOpenModal(true);
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: selectedClass ? 'Selected Class' : 'Classes', value: summary.totalClasses, tone: 'bg-blue-50 border-blue-100 text-blue-700' },
          { label: 'Total Periods', value: summary.totalPeriods, tone: 'bg-emerald-50 border-emerald-100 text-emerald-700' },
          { label: 'Teachers', value: summary.uniqueTeachers, tone: 'bg-amber-50 border-amber-100 text-amber-700' },
          { label: 'Rooms', value: summary.activeRooms, tone: 'bg-rose-50 border-rose-100 text-rose-700' },
        ].map((card) => (
          <div key={card.label} className={`rounded-2xl border px-4 py-4 shadow-sm ${card.tone}`}>
            <p className="text-xs font-semibold uppercase tracking-wide opacity-70">{card.label}</p>
            <p className="mt-1 text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-1 flex-col gap-3 md:flex-row">
            <div className="md:min-w-[260px] md:max-w-sm">
              <Search
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder={selectedClass ? 'Search subject, teacher, room or period' : 'Search class, subject, teacher or room'}
              />
            </div>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="min-h-11 rounded-full border border-gray-200 bg-gray-50 px-4 text-sm font-medium text-gray-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">All Classes</option>
              {classOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              text="Week View"
              variant={viewMode === 'week' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('week')}
            />
            <Button
              text="Day View"
              variant={viewMode === 'day' ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('day')}
            />
          </div>
        </div>

        {selectedClass && (
          <div className="mt-4 rounded-2xl bg-gray-50/80 p-3">
            <DayTabs selectedDay={selectedDay} setSelectedDay={setSelectedDay} />
          </div>
        )}
      </div>

      {openModal && (
        <TimeTableModal
          onClose={() => {
            setOpenModal(false);
            setEditItem(null);
          }}
          onAdd={handleAddTimeTable}
          onUpdate={handleUpdateTimeTable}
          editData={editItem}
          defaultDay={selectedDay}
          defaultClassName={selectedClass}
        />
      )}

      <TimeTable
        selectedDay={selectedDay}
        selectedClass={selectedClass}
        onChangeClass={setSelectedClass}
        setEditItem={setEditItem}
        setOpenModal={setOpenModal}
        timeTable={selectedClass ? selectedClassEntries : allClassEntries}
        viewMode={viewMode}
        onRefresh={handleRefresh}
      />
    </div>
  );
};

export default TimeTableModule;
