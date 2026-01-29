import { useState, useEffect } from 'react';
import { coursesAPI } from '../api/services';
import { Link } from 'react-router-dom';

const MyCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const fetchMyCourses = async () => {
    try {
      console.log('Fetching my courses');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await coursesAPI.getMyCourses();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const coursesData = response.data.results || response.data;
      setCourses(Array.isArray(coursesData) ? coursesData : []);
      console.log('My courses loaded:', coursesData.length);
    } catch (err) {
      console.error('Error fetching my courses:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load courses';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Your Courses...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Error Loading Courses</h2>
        <p style={{color: '#e74c3c', fontSize: '1.1rem', marginBottom: '1.5rem'}}>{error}</p>
        <button onClick={fetchMyCourses} style={styles.enrollBtn}>
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Courses</h1>

      {courses.length === 0 ? (
        <div style={styles.emptyState}>
          <p>You haven't enrolled in any courses yet.</p>
          <Link to="/courses" style={styles.browseLink}>
            Browse Courses
          </Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {courses.map((course) => (
            <div key={course.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{course.title}</h3>
              <p style={styles.description}>{course.description}</p>
              
              <div style={styles.info}>
                <p><strong>Activity:</strong> {course.activity?.title || 'N/A'}</p>
                <p><strong>Instructor:</strong> {course.instructor?.username || 'TBA'}</p>
                <p><strong>Students:</strong> {course.student_count}</p>
              </div>

              <div style={styles.actions}>
                <Link to={`/courses/${course.id}`} style={styles.viewBtn}>
                  View Course
                </Link>
                <Link to={`/courses/${course.id}/assignments`} style={styles.assignmentsBtn}>
                  Assignments
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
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
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
  },
  browseLink: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '2rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  cardTitle: {
    color: '#2c3e50',
    marginBottom: '1rem',
  },
  description: {
    color: '#7f8c8d',
    marginBottom: '1rem',
  },
  info: {
    fontSize: '0.9rem',
    color: '#34495e',
    marginBottom: '1rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
  },
  viewBtn: {
    flex: 1,
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
    textAlign: 'center',
  },
  assignmentsBtn: {
    flex: 1,
    backgroundColor: '#e67e22',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
    textAlign: 'center',
  },
};

export default MyCourses;
