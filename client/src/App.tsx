import { Routes, Route, Link, NavLink } from 'react-router-dom';
import Courses from './pages/Courses';
import Professors from './pages/Professors';
import CourseDetail from './pages/CourseDetail';
import ProfessorDetail from './pages/ProfessorDetail';
import { RatingForm } from './components/RatingForm';
import ThemeToggle from './components/ThemeToggle';
import Admin from './pages/Admin';
import { useState } from 'react';
import LoginModal from './auth/LoginModal';
import { useMe } from './auth/useMe';
import api from './api';


export default function App() {
  const { data: me } = useMe();
  const [authOpen, setAuthOpen] = useState(false);
  const navClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'btn btn-ghost text-primary font-semibold' : 'btn btn-ghost';

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300/50">
      <header className="bg-base-100/80 backdrop-blur border-b border-base-300 sticky top-0 z-10">
        <div className="navbar container mx-auto px-4">
          <div className="navbar-start">
            <Link to="/" className="btn btn-ghost text-2xl font-extrabold">IITK Ratings</Link>
          </div>
          <div className="navbar-center hidden md:flex">
            <nav className="flex gap-1">
              <NavLink to="/courses" className={navClass}>Courses</NavLink>
              <NavLink to="/professors" className={navClass}>Professors</NavLink>
              <NavLink to="/rate" className={navClass}>Rate</NavLink>
            </nav>
          </div>
          <div className="navbar-end gap-2">
            <ThemeToggle />
            {/* Mobile nav */}
            {/* <div className="md:hidden dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost">Menu ▾</label>
              <ul tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-10 w-40 p-2 shadow">
                <li><Link to="/courses">Courses</Link></li>
                <li><Link to="/professors">Professors</Link></li>
                <li><Link to="/rate">Rate</Link></li>
              </ul>
            </div> */}
          </div>
        </div>
        {me ? (
          <div className="flex items-center gap-2">
            <span className="badge badge-outline">{me.email}</span>
            {me.verifiedStudent && <span className="badge badge-success">Verified IITK</span>}
            <button className="btn btn-ghost btn-sm" onClick={async () => { await api.post('/auth/logout'); window.location.reload(); }}>
              Logout
            </button>
          </div>
        ) : (<div></div>)}
        <LoginModal open={authOpen} setOpen={setAuthOpen} />
      </header>

      <main className="container mx-auto px-4 py-6 md:py-10">
        <Routes>
          <Route path="/course/:id" element={<CourseDetail />} />
          <Route path="/professor/:id" element={<ProfessorDetail />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/professors" element={<Professors />} />
          <Route path="/rate" element={<RatingForm />} />
          <Route
            path="/"
            element={
              <div className="hero min-h-[45vh] bg-base-100/80 backdrop-blur rounded-2xl shadow-md border border-base-300/50">
                <div className="hero-content text-center">
                  <div className="max-w-2xl">
                    <h1 className="text-5xl font-extrabold">Find the best courses & profs</h1>
                    <p className="py-4 text-base-content/70">
                      Rate teaching, grading, assignments, difficulty — and see the top picks.
                    </p>
                    <div className="flex gap-3 justify-center">
                      <Link className="btn btn-primary" to="/courses">Browse Courses</Link>
                      <Link className="btn btn-outline" to="/professors">Top Professors</Link>
                      <Link className="btn" to="/rate">Leave a Rating</Link>
                    </div>
                  </div>
                </div>
              </div>
            }
          />
          <Route path="*" element={<div className="alert alert-warning">Page not found.</div>} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>

  );
}