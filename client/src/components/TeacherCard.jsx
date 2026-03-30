import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSubjectsByTeacher } from "../features/subjectThunk";

const TeacherCard = ({ teacher, teacherId }) => {
  const dispatch = useDispatch();

  const classList = useSelector(state => state.classes.classes);
  const inchargeClasses = classList.filter(
    cls => cls.incharge === teacherId
  );

  const subjectsbyClass = useSelector(
    (state) => state.subjects.subjectsByClass
  );

  const allSubjects = subjectsbyClass.flatMap(cls =>
    cls.subjects.map(sub => ({
      ...sub,
      className: cls.className
    }))
  );

  const assignedSubjects = allSubjects.filter(
    sub => sub.teacher?._id === teacher._id
  );

  useEffect(() => {
    if (!teacherId) return;
    dispatch(fetchSubjectsByTeacher(teacherId));
  }, [teacherId, dispatch]);

  return (
    <div className="bg-white rounded-2xl shadow-md border hover:shadow-lg transition p-5 flex flex-col gap-4">
      
      {/* Teacher Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
          {teacher.teacherName?.charAt(0)}
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            {teacher.teacherName}
          </h2>
          <p className="text-xs text-gray-500">Teacher</p>
        </div>
      </div>

      {/* Incharge Classes */}
      <div className="bg-gray-50 rounded-lg p-3">
        <p className="text-sm font-medium text-gray-700 mb-1">
          Incharge Of
        </p>
        {inchargeClasses.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {inchargeClasses.map(cls => (
              <span
                key={cls._id}
                className="px-3 py-1 text-xs rounded-full bg-primary/10 text-primary font-medium"
              >
                {cls.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-400">
            Not incharge of any class
          </p>
        )}
      </div>

      {/* Assigned Subjects */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">
          Assigned Subjects
        </p>

        {assignedSubjects.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {assignedSubjects.map(sub => (
              <li
                key={sub._id}
                className="flex justify-between items-center bg-gray-50 rounded-lg px-3 py-2 text-sm"
              >
                <span className="font-medium text-gray-800">
                  {sub.name}
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-600">
                  {sub.className}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-gray-400">
            No subjects assigned
          </p>
        )}
      </div>

    </div>
  );
};

export default TeacherCard;
