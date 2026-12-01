function SelectedCourses({ selectedCourses, onSelectCourse }) {
  return (
    <section className="selected-courses">
      <h2>Your Courses</h2>

      {selectedCourses.length === 0 ? (
        <p>No courses selected yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Course Code</th>
            </tr>
          </thead>
          <tbody>
            {selectedCourses.map((courseCode) => (
              <tr key={courseCode}>
                <td>
                  <button
                    className="course-link"
                    onClick={() => onSelectCourse(courseCode)}
                  >
                    {courseCode}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default SelectedCourses;
