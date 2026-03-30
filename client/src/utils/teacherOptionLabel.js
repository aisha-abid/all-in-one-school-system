export const getTeacherSubjectNames = (teacherId, subjectsByClass = []) => {
  if (!teacherId) return [];

  const names = subjectsByClass.flatMap((cls) =>
    (cls.subjects || [])
      .filter((subject) => String(subject.teacher?._id || subject.teacher) === String(teacherId))
      .map((subject) => subject.name)
  );

  return [...new Set(names)];
};

export const getTeacherOptionLabel = (teacher, subjectsByClass = []) => {
  if (!teacher) return "";

  const subjectNames = getTeacherSubjectNames(teacher._id || teacher.id, subjectsByClass);

  if (subjectNames.length > 0) {
    return `${teacher.teacherName} - ${subjectNames.join(", ")}`;
  }

  if (teacher.specialization?.trim()) {
    return `${teacher.teacherName} - ${teacher.specialization}`;
  }

  return teacher.teacherName || "Unknown Teacher";
};
