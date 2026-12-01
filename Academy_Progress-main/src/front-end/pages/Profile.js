import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';
import Navbar from '../components/componentsProfile/Navbar';
import StudentInfo from '../components/componentsProfile/componentsStudent/StudentInfo';
import AcademicProgress from '../components/componentsProfile/componentsStudent/AcademicProgress';
import AdvisingSessionReview from '../components/componentsProfile/componentsStudent/AdvisingSessionReview';
import InstructorInfo from '../components/componentsProfile/componentsInstructor/InstructorInfo';
import SelectCourses from '../components/componentsProfile/SelectCourses';

import SelectedCourses from '../components/componentsProfile/componentsInstructor/SelectedCourses';
import CourseTable from '../components/componentsProfile/componentsInstructor/CourseTable';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCourse, setActiveCourse] = useState(null);
  const [draftCourses, setDraftCourses] = useState([]);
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
      });
  }, [navigate]);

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
        <p style={{ textAlign: 'center', marginTop: '28px' }}>
          The Advisor profile is not built yet.
        </p>
      )}
    </>
  );
}

export default Profile;
