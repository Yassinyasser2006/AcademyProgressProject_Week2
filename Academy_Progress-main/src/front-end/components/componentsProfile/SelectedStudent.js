function SelectedStudent({ students, selectedStudent, onSelectStudent }) {
  return (
    <div className="selected-student">
      <h2>Selected Student</h2>
      <table>
        <thead>
          <tr>
            <th>Student Name</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td>No students assigned.</td>
            </tr>
          ) : (
            students.map((student) => {
              const studentId = student._id || student.id;
              const selectedId = selectedStudent?._id || selectedStudent?.id;
              const isSelected = Boolean(selectedId && studentId === selectedId);
              const studentName = student.fullName || student.name;

              return (
                <tr
                  key={studentId || studentName}
                  className={isSelected ? 'selected-row' : ''}
                >
                  <td>
                    <button
                      type="button"
                      className={`student-name-button${isSelected ? ' active' : ''}`}
                      onClick={() => onSelectStudent(student)}
                    >
                      {studentName}
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default SelectedStudent;
