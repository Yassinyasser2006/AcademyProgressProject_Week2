function SelectedStudents({ students, selectedStudent, onSelectStudent }) {
  return (
    <section className="selected-students">
      <h2>Your Students</h2>

      {students.length === 0 ? (
        <p>No students assigned yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Student Name</th>
            </tr>
          </thead>

          <tbody>
            {students.map((student) => {
              const studentId = student._id || student.id;
              const selectedId = selectedStudent?._id || selectedStudent?.id;

              const isSelected = Boolean(
                selectedId && studentId === selectedId
              );

              const studentName = student.fullName || student.name;

              return (
                <tr
                  key={studentId || studentName}
                  className={isSelected ? 'active-student' : ''}
                >
                  <td>
                    <button
                      type="button"
                      className="student-button"
                      onClick={() => onSelectStudent(student)}
                    >
                      {studentName}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default SelectedStudents;
