import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';
import Navbar from '../components/componentsProfile/Navbar';
import StudentInfo from '../components/componentsProfile/StudentInfo';
import AdvisorInfo from '../components/componentsProfile/AdvisorInfo';
import SelectedStudent from '../components/componentsProfile/SelectedStudent';
import AcademicProgress from '../components/componentsProfile/AcademicProgress';
import AdvisingSessionReview from '../components/componentsProfile/AdvisingSessionReview';

const MOCK_STUDENTS = [
  {
    _id: 'mock-1',
    fullName: 'Sara Ahmed',
    universityId: '20220101',
    role: 'Student',
    department: 'Computer Science',
    email: 'sara.ahmed@university.edu',
    courses: [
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
    ],
  },
  {
    _id: 'mock-2',
    fullName: 'Omar Khaled',
    universityId: '20220214',
    role: 'Student',
    department: 'Computer Science',
    email: 'omar.khaled@university.edu',
    courses: [
      {
        course: 'CS302',
        attendance: '65%',
        grade: 'D',
        status: 'Warning',
        plan: 'Schedule weekly advising check-ins',
      },
      {
        course: 'CS309',
        attendance: '92%',
        grade: 'A',
        status: 'On Track',
        plan: 'Maintain current performance',
      },
      {
        course: 'MATH201',
        attendance: '88%',
        grade: 'B+',
        status: 'On Track',
        plan: 'Continue practice problem sets',
      },
    ],
  },
  {
    _id: 'mock-3',
    fullName: 'Lina Hassan',
    universityId: '20220309',
    role: 'Student',
    department: 'Mathematics',
    email: 'lina.hassan@university.edu',
    courses: [
      {
        course: 'CS301',
        attendance: '95%',
        grade: 'A',
        status: 'On Track',
        plan: 'Explore honors project options',
      },
      {
        course: 'CS305',
        attendance: '84%',
        grade: 'B',
        status: 'On Track',
        plan: 'Review lab assignments ahead of exams',
      },
      {
        course: 'PHYS101',
        attendance: '68%',
        grade: 'C-',
        status: 'Warning',
        plan: 'Join peer tutoring group',
      },
    ],
  },
];

function formatProfileUser(data) {
  return {
    _id: data._id,
    profilePicture: null,
    name: data.fullName,
    role: data.role,
    id: data.universityId,
    department: data.department || 'N/A',
    email: data.email,
    assignedAdvisor: data.assignedAdvisor,
    courses: data.courses,
  };
}

function isAdvisorRole(role) {
  return role === 'Advisor' || role === 'Instructor';
}

function Profile() {
  const navigate = useNavigate();
  const [profileUser, setProfileUser] = useState(null);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const selectedStudentIdRef = useRef(null);

  useEffect(() => {
    document.title = 'Profile - Faculty of Science';

    let isCancelled = false;

    async function loadProfile() {
      const savedUser = localStorage.getItem('currentUser');
      if (!savedUser) {
        navigate('/login');
        return;
      }

      const parsedUser = JSON.parse(savedUser);
      let activeUserData = parsedUser;

      if (parsedUser._id) {
        try {
          const response = await fetch(
            `http://localhost:5000/api/users/${parsedUser._id}`
          );
          if (response.ok) {
            activeUserData = await response.json();
          }
        } catch {
          activeUserData = parsedUser;
        }
      }

      if (isCancelled) return;

      setProfileUser(formatProfileUser(activeUserData));
      setSelectedStudent(null);
      selectedStudentIdRef.current = null;

      if (isAdvisorRole(activeUserData.role)) {
        try {
          const studentsResponse = await fetch(
            `http://localhost:5000/api/users?role=Student&assignedAdvisor=${encodeURIComponent(
              activeUserData.fullName
            )}`
          );
          if (!studentsResponse.ok) {
            throw new Error('Failed to fetch assigned students');
          }
          const studentsData = await studentsResponse.json();
          if (!isCancelled) {
            setAssignedStudents(studentsData);
          }
        } catch {
          if (!isCancelled) {
            setAssignedStudents(MOCK_STUDENTS);
          }
        }
      } else {
        setAssignedStudents([]);
      }
    }

    loadProfile();

    return () => {
      isCancelled = true;
    };
  }, [navigate]);

  async function handleSelectStudent(student) {
    const targetId = student._id || student.id;
    selectedStudentIdRef.current = targetId;
    setSelectedStudent(student);

    if (student._id && !String(student._id).startsWith('mock-')) {
      try {
        const response = await fetch(
          `http://localhost:5000/api/users/${student._id}`
        );
        if (!response.ok) return;
        const freshStudent = await response.json();
        if (selectedStudentIdRef.current === targetId) {
          setSelectedStudent(freshStudent);
        }
      } catch {
        return;
      }
    }
  }

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  if (!profileUser) return null;

  if (isAdvisorRole(profileUser.role)) {
    return (
      <>
        <Navbar onSignOut={handleSignOut} />
        <AdvisorInfo advisor={profileUser} />
        <SelectedStudent
          students={assignedStudents}
          selectedStudent={selectedStudent}
          onSelectStudent={handleSelectStudent}
        />
        {selectedStudent && (
          <AcademicProgress
            courses={selectedStudent.courses}
            studentName={selectedStudent.fullName || selectedStudent.name}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Navbar onSignOut={handleSignOut} />
      <StudentInfo student={profileUser} />
      <AcademicProgress courses={profileUser.courses} />
      <AdvisingSessionReview />
    </>
  );
}

export default Profile;