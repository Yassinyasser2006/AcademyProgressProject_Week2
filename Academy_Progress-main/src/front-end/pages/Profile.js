import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';
import Navbar from '../components/componentsProfile/Navbar';
import ThisStudentTable from '../components/componentsProfile/componentsAdvisor/ThisStudentTable';
import StudentInfo from '../components/componentsProfile/componentsStudent/StudentInfo';
import AcademicProgress from '../components/componentsProfile/componentsStudent/AcademicProgress';
import AdvisingSessionReview from '../components/componentsProfile/componentsStudent/AdvisingSessionReview';
import InstructorInfo from '../components/componentsProfile/componentsInstructor/InstructorInfo';
import SelectCourses from '../components/componentsProfile/SelectCourses';
import AdvisorInfo from '../components/componentsProfile/componentsAdvisor/AdvisorInfo';
import SelectStudents from '../components/componentsProfile/componentsAdvisor/SelectStudents';
import SelectedStudents from '../components/componentsProfile/componentsAdvisor/SelectedStudents';
import SelectedCourses from '../components/componentsProfile/componentsInstructor/SelectedCourses';
import CourseTable from '../components/componentsProfile/componentsInstructor/CourseTable';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCourse, setActiveCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [draftCourses, setDraftCourses] = useState([]);
  const [draftStudents, setDraftStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isStudentSelectionFinalized, setIsStudentSelectionFinalized] = useState(false);
  const [isRegistrationFinalized, setIsRegistrationFinalized] = useState(false);

  useEffect(() => {
    document.title = 'Profile - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(savedUser);

    fetch(`http://localhost:5001/api/users/${parsedUser._id}`)
      .then((res) => res.json())
      .then((data) => {
        console.log('Profile MongoDB ID:', data._id);
        setUser({
          _id: data._id,
          profilePicture: null,
          name: data.fullName,
          role: data.role,
          id: data.universityId,
          department: data.department || 'N/A',
          email: data.email,
          assignedAdvisor: data.assignedAdvisor,
          // Keep only the course codes, e.g. ['CS302', 'CS309']
          courses: data.courses || [],
        });
        setSelectedCourses(data.selectedCourses || []);
        setDraftCourses(data.selectedCourses || []);
        setIsRegistrationFinalized(data.registrationFinalized || false);
        setDraftStudents(data.selectedStudents || []);
        setIsStudentSelectionFinalized(data.studentSelectionFinalized || false);
      })
      .catch(() => {
        setUser({
          _id: parsedUser._id,
          profilePicture: null,
          name: parsedUser.fullName,
          role: parsedUser.role,
          id: parsedUser.universityId,
          department: parsedUser.department || 'N/A',
          email: parsedUser.email,
          assignedAdvisor: parsedUser.assignedAdvisor,
          courses: parsedUser.courses || [],
        });

        // Restore advisor's saved student selection
        setDraftStudents(parsedUser.selectedStudents || []);
        setIsStudentSelectionFinalized(
          parsedUser.studentSelectionFinalized || false
        );
      });
  }, [navigate]);

  useEffect(() => {
    if (!user || user.role !== 'Advisor') return;

    fetch('http://localhost:5001/api/users')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch students.');
        return res.json();
      })
      .then((data) => {
        const allStudents = data.filter(
          (student) => student.role === 'Student'
        );

        setStudents(allStudents);
      })
      .catch((error) => {
        console.error('Error fetching students:', error);
      });
  }, [user]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  // Adds the course if it isn't selected, removes it if it is

  function handleToggleCourse(courseCode) {
    if (draftCourses.includes(courseCode)) {
      setDraftCourses(draftCourses.filter((code) => code !== courseCode));
    } else {
      setDraftCourses([...draftCourses, courseCode]);
    }
  }
  function handleToggleStudent(studentId) {
    if (isStudentSelectionFinalized) return;

    setDraftStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  }
  async function handleFinalizeSelection() {
    try {
      const url = `http://localhost:5001/api/users/${user._id}/student-selection`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedStudents: draftStudents,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Student selection failed.');
      }

      setIsStudentSelectionFinalized(data.studentSelectionFinalized);
    } catch (error) {
      console.error('Student selection error:', error);
      alert(error.message);
    }
  }

  async function handleFinalizeRegistration() {
    try {
      const url = `http://localhost:5001/api/users/${user._id}/registration`;

      console.log('User ID:', user._id);
      console.log('Request URL:', url);
      console.log('Selected courses:', draftCourses);

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          selectedCourses: draftCourses,
        }),
      });

      const data = await response.json();

      console.log('Server response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setSelectedCourses(data.selectedCourses);
      setIsRegistrationFinalized(data.registrationFinalized);
    } catch (error) {
      console.error('Registration error:', error);
      alert(error.message);
    }
  }

  async function handleDeleteCourse(courseCode) {
    try {
      const response = await fetch(
        `http://localhost:5001/api/users/${user._id}/courses/${courseCode}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete course.');
      }

      // Update the displayed courses
      setUser((previousUser) => ({
        ...previousUser,
        courses: previousUser.courses.filter(
          (course) => course.course !== courseCode
        ),
      }));

      // Update the selected courses
      setSelectedCourses((previousCourses) =>
        previousCourses.filter((code) => code !== courseCode)
      );
    } catch (error) {
      alert(error.message);
      throw error;
    }
  }

  if (!user) return null;

  return (
    <>
      <Navbar onSignOut={handleSignOut} />

      {user.role === 'Student' && (
        <>
          <StudentInfo student={user} />

          {!isRegistrationFinalized ? (
            <SelectCourses
              courses={user.courses}
              draftCourses={draftCourses}
              onToggleCourse={handleToggleCourse}
              onFinalizeRegistration={handleFinalizeRegistration}
            />
          ) : (
            <AcademicProgress
              courses={user.courses}
              selectedCourses={selectedCourses}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onDeleteCourse={handleDeleteCourse}
            />
          )}

          <AdvisingSessionReview studentId={user._id} />
        </>
      )}

      {user.role === 'Instructor' && (
        <>
          <InstructorInfo instructor={user} />

          {!isRegistrationFinalized ? (
            <SelectCourses
              courses={user.courses}
              draftCourses={draftCourses}
              onToggleCourse={handleToggleCourse}
              onFinalizeRegistration={handleFinalizeRegistration}
            />
          ) : (
            <SelectedCourses
              selectedCourses={selectedCourses}
              onSelectCourse={setActiveCourse}
            />
          )}

          {activeCourse && (
            <CourseTable
              courseCode={activeCourse}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
            />
          )}
        </>
      )}

      {user.role === 'Advisor' && (
        <>
          <AdvisorInfo advisor={user} />

          {!isStudentSelectionFinalized ? (
            <SelectStudents
              students={students.filter((student) => !student.assignedAdvisor)}
              draftStudents={draftStudents}
              onToggleStudent={handleToggleStudent}
              onFinalizeSelection={handleFinalizeSelection}
            />
          ) : (
            <>
              <SelectedStudents
                students={students.filter((student) =>
                  draftStudents.includes(student._id)
                )}
                selectedStudent={selectedStudent}
                onSelectStudent={setSelectedStudent}
              />

              {selectedStudent && (
                <ThisStudentTable
                  student={selectedStudent}
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                />
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

export default Profile;
