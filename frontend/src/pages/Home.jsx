import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user, isStudent, isManager, isCurator } = useContext(AuthContext);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Welcome to EduPlatform, {user?.first_name || user?.username}!</h1>
      
      <div style={styles.card}>
        <h2>Your Role: {user?.role}</h2>
        <p style={styles.subtitle}>Quick Links</p>
        
        <div style={styles.linkGrid}>
          <Link to="/activities" style={styles.linkCard}>
            <h3>Browse Activities</h3>
            <p>View all available activities</p>
          </Link>

          <Link to="/courses" style={styles.linkCard}>
            <h3>Browse Courses</h3>
            <p>Explore courses and lessons</p>
          </Link>

          {isStudent() && (
            <>
              <Link to="/my-activities" style={styles.linkCard}>
                <h3>My Activities</h3>
                <p>View your registered activities</p>
              </Link>

              <Link to="/my-courses" style={styles.linkCard}>
                <h3>My Courses</h3>
                <p>Access your enrolled courses</p>
              </Link>

              <Link to="/my-submissions" style={styles.linkCard}>
                <h3>My Submissions</h3>
                <p>Check assignment submissions</p>
              </Link>
            </>
          )}

          {isCurator() && (
            <>
              <Link to="/my-courses" style={styles.linkCard}>
                <h3>My Courses</h3>
                <p>Manage your courses</p>
              </Link>

              <Link to="/pending-submissions" style={styles.linkCard}>
                <h3>Pending Reviews</h3>
                <p>Review student submissions</p>
              </Link>
            </>
          )}

          {isManager() && (
            <>
              <Link to="/create-activity" style={styles.linkCard}>
                <h3>Create Activity</h3>
                <p>Add a new activity</p>
              </Link>

              <Link to="/create-course" style={styles.linkCard}>
                <h3>Create Course</h3>
                <p>Add a new course</p>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  title: {
    color: '#2c3e50',
    marginBottom: '2rem',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#7f8c8d',
    marginTop: '1rem',
    marginBottom: '1.5rem',
  },
  linkGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  linkCard: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    textDecoration: 'none',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
};

export default Home;
