import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  HomeIcon, 
  UsersIcon, 
  BookOpenIcon, 
  ClipboardDocumentListIcon, 
  CalendarDaysIcon, 
  AcademicCapIcon, 
  ChartBarSquareIcon,
  QuestionMarkCircleIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline'; 

const Sidebar = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    if (!user) return [];

    const baseLinks = [
      { to: `/${user.role}/dashboard`, label: 'Dashboard', icon: HomeIcon },
    ];

    if (user.role === 'admin') {
      return [
        ...baseLinks,
        { to: '/admin/users', label: 'Manage Users', icon: UsersIcon },
        { to: '/admin/courses', label: 'Manage Courses', icon: BookOpenIcon },
      ];
    }

    if (user.role === 'teacher') {
      return [
        ...baseLinks,
        { to: '/teacher/courses', label: 'My Courses', icon: AcademicCapIcon },
        { to: '/teacher/assignments', label: 'Assignments', icon: ClipboardDocumentListIcon },
        { to: '/teacher/quizzes', label: 'Quizzes', icon: QuestionMarkCircleIcon },
        { to: '/teacher/grades', label: 'Grade Submissions', icon: ChartBarSquareIcon },
        { to: '/teacher/attendance', label: 'Mark Attendance', icon: CalendarDaysIcon },
        { to: '/teacher/attendance-sheet', label: 'Attendance Sheet', icon: ClipboardDocumentListIcon },
      ];
    }

    if (user.role === 'student') {
      return [
        ...baseLinks,
        { to: '/student/courses', label: 'My Courses', icon: AcademicCapIcon },
        { to: '/student/assignments', label: 'Assignments', icon: ClipboardDocumentListIcon },
        { to: '/student/quizzes', label: 'Quizzes', icon: QuestionMarkCircleIcon },
        { to: '/student/grades', label: 'My Grades & Att.', icon: ChartBarSquareIcon },
      ];
    }

    return [];
  };

  const links = getLinks();

  return (
    <div className="w-64 bg-gray-800 text-white p-6 hidden md:block shadow-2xl flex flex-col">
      <h2 className="text-3xl font-extrabold text-indigo-400 mb-8">LMS</h2>
      <nav className="flex flex-col flex-grow">
        <ul className="space-y-2 flex-grow">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center p-3 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`
                }
              >
                <link.icon className="h-5 w-5 mr-3" />
                <span className="font-medium">{link.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
        <div className="pt-4 border-t border-gray-700">
          <button
            onClick={logout}
            className="flex items-center p-3 rounded-lg transition-colors duration-200 text-gray-300 hover:bg-red-700 hover:text-white w-full"
          >
            <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;