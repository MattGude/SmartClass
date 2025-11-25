import React from "react";

const StudentsList = ({ students }) => {
  const studentList = students.filter((user) => user.courseRole === "STUDENT");
  const teacherList = students.filter((user) => user.courseRole === "PROFESSOR" || user.courseRole === "TA");

  if (studentList.length === 0 && teacherList.length === 0) {
    return <p className="text-muted">No students enrolled yet.</p>;
  }

  return (
    <>
      {teacherList.length > 0 && (
        <>
          <h6 className="fw-bold mt-3 mb-2">Instructors</h6>
          {teacherList.map((teacher) => (
            <div
              key={teacher.id}
              className="border-bottom py-2 d-flex justify-content-between align-items-center"
            >
              <div>
                <div>{teacher.username}</div>
                <small className="text-muted">{teacher.email}</small>
              </div>
              <span className="badge bg-danger">{teacher.courseRole}</span>
            </div>
          ))}
        </>
      )}
      {studentList.length > 0 && (
        <>
          <h6 className="fw-bold mt-3 mb-2">Students</h6>
          {studentList.map((student) => (
            <div
              key={student.id}
              className="border-bottom py-2 d-flex justify-content-between align-items-center"
            >
              <div>
                <div>{student.username}</div>
                <small className="text-muted">{student.email}</small>
              </div>
              <span className="badge bg-primary">{student.courseRole}</span>
            </div>
          ))}
        </>
      )}
    </>
  );
};

export default StudentsList;