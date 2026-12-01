function SelectCourses({
  courses,
  draftCourses,
  onToggleCourse,
  onFinalizeRegistration,
}) {
  return (
    <section className="select-courses">
      <h2>Select Courses</h2>

      {courses.length === 0 ? (
        <p>No courses are assigned to you yet.</p>
      ) : (
        <>
          <ul>
            {courses.map((course) => (
              <li key={course.course}>
                <label>
                  <input
                    type="checkbox"
                    checked={draftCourses.includes(course.course)}
                    onChange={() => onToggleCourse(course.course)}
                  />
                  {course.course}
                </label>
              </li>
            ))}
          </ul>
          <button type="button" className="finalize-register" onClick={onFinalizeRegistration}>
            Finalize Registration
          </button>
        </>
      )}
    </section>
  );
}

export default SelectCourses;
