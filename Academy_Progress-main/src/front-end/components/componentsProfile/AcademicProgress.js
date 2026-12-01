const DEFAULT_COURSES = [
  {
    course: 'CS302',
    attendance: '90%',
    grade: 'A',
    status: 'On Track',
    plan: 'Continue current study plan',
  },
  {
    course: 'CS309',
    attendance: '85%',
    grade: 'B+',
    status: 'On Track',
    plan: 'Seek additional help and resources',
  },
  {
    course: 'CS305',
    attendance: '70%',
    grade: 'C',
    status: 'Warning',
    plan: 'Attend tutoring sessions and review materials',
  },
];

function AcademicProgress({ courses, studentName }) {
  const courseList =
    courses && courses.length > 0 ? courses : DEFAULT_COURSES;

  return (
    <div className="academic-progress">
      <h2>
        Academic Progress &amp; Risk Thresholds
        {studentName ? ` - ${studentName}` : ''}
      </h2>
      <table>
        <thead>
          <tr>
            <th>Course</th>
            <th>Attendance</th>
            <th>Current Grade</th>
            <th>Risk Status</th>
            <th>Advising Plan</th>
          </tr>
        </thead>
        <tbody>
          {courseList.map((item, index) => {
            const isWarning = item.status?.toLowerCase() === 'warning';
            return (
              <tr key={`${item.course}-${index}`}>
                <td>{item.course}</td>
                <td>{item.attendance}</td>
                <td>{item.grade}</td>
                <td>
                  <span className={isWarning ? 'warning' : 'on-track'}>
                    {item.status}
                  </span>
                </td>
                <td>{item.plan}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AcademicProgress;