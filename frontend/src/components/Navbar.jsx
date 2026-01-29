import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isStudent, isManager, isCurator } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log('Logout clicked');
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          EduPlatform
        </Link>

        <div style={styles.links}>
          <Link to="/activities" style={styles.link}>
            Activities
          </Link>

          <Link to="/courses" style={styles.link}>
            Courses
          </Link>

          {isStudent() && (
            <>
              <Link to="/my-activities" style={styles.link}>
                My Activities
              </Link>
              <Link to="/my-courses" style={styles.link}>
                My Courses
              </Link>
              <Link to="/my-submissions" style={styles.link}>
                My Submissions
              </Link>
            </>
          )}

          {isCurator() && (
            <>
              <Link to="/my-courses" style={styles.link}>
                My Courses
              </Link>
              <Link to="/pending-submissions" style={styles.link}>
                Pending Reviews
              </Link>
            </>
          )}

          {isManager() && (
            <>
              <Link to="/create-activity" style={styles.link}>
                Create Activity
              </Link>
              <Link to="/create-course" style={styles.link}>
                Create Course
              </Link>
            </>
          )}

          <div style={styles.userInfo}>
            <span style={styles.username}>{user.username}</span>
            <span style={styles.role}>({user.role})</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: '#2c3e50',
    padding: '1rem 0',
    marginBottom: '2rem',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: 'white',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: 'white',
    marginLeft: '1rem',
  },
  username: {
    fontWeight: 'bold',
  },
  role: {
    color: '#95a5a6',
    fontSize: '0.9rem',
  },
  logoutBtn: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    marginLeft: '0.5rem',
  },
};

export default Navbar;
