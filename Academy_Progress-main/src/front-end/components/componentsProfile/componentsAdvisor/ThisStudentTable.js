import { useState, useEffect } from 'react';
import Search from '../Search';
import editIcon from '../../../../photos/edit.png';

function ThisStudentTable({ student, searchTerm = '', setSearchTerm }) {
  const [courses, setCourses] = useState([]);
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCourses(student?.courses || []);
  }, [student]);

  const selectedCourses = student?.selectedCourses || [];

  const displayedCourses = courses.filter((course) => {
    const isSelected = selectedCourses.includes(course.course);

    const matchesSearch = Object.values(course).some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    return isSelected && matchesSearch;
  });

  function handleEdit(courseCode, currentValue) {
    setEditingCell(courseCode);
    setEditValue(currentValue ?? '');
  }

  function handleCancel() {
    setEditingCell(null);
    setEditValue('');
  }

  async function handleSave(courseCode) {
    try {
      setSaving(true);

      const url = `http://localhost:5001/api/users/${encodeURIComponent(
        student._id
      )}/courses/${encodeURIComponent(courseCode)}`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          field: 'plan',
          value: editValue,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed.');
      }

      setCourses((previousCourses) =>
        previousCourses.map((course) =>
          course.course === courseCode
            ? { ...course, plan: data.course.plan }
            : course
        )
      );

      handleCancel();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  function renderEditablePlan(course) {
    const isEditing = editingCell === course.course;

    if (isEditing) {
      return (
        <td>
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
          />

          <button
            type="button"
            onClick={() => handleSave(course.course)}
            disabled={saving}
          >
            Save
          </button>

          <button type="button" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </td>
      );
    }

    return (
      <td>
        {course.plan || 'No advising plan'}{' '}
        <button
          type="button"
          onClick={() => handleEdit(course.course, course.plan)}
          title="Edit Advising Plan"
        >
          <img src={editIcon} alt="Edit" className="edit-icon" />
        </button>
      </td>
    );
  }

    return (
      <div className="academic-progress">
        <section className="course-table">
          <h2>Academic Progress & Risk Thresholds</h2>
          <h3>{student?.fullName || student?.name}</h3>

          <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} />

          {displayedCourses.length === 0 ? (
            <p>No matching courses found.</p>
          ) : (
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
                {displayedCourses.map((course) => (
                  <tr key={course.course}>
                    <td>{course.course}</td>
                    <td>{course.attendance}</td>
                    <td>{course.grade}</td>
                    <td>
                      <span
                        className={
                          course.status === 'On Track' ? 'on-track' : 'warning'
                        }
                      >
                        {course.status}
                      </span>
                    </td>

                    {renderEditablePlan(course)}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    );
}

export default ThisStudentTable;
