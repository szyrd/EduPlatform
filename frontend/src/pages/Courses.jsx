import { useState, useEffect, useContext } from 'react';
import { coursesAPI } from '../api/services';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isStudent } = useContext(AuthContext);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      console.log('Fetching courses list');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await coursesAPI.getAll();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const coursesData = response.data.results || response.data;
      setCourses(Array.isArray(coursesData) ? coursesData : []);
      console.log('Courses loaded:', coursesData.length);
    } catch (err) {
      console.error('Error fetching courses:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load courses';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      console.log('Enrolling in course:', courseId);
      await coursesAPI.enroll(courseId);
      alert('Successfully enrolled in course!');
      fetchCourses();
    } catch (err) {
      console.error('Error enrolling:', err);
      alert(err.response?.data?.error || 'Failed to enroll');
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Courses...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Error Loading Courses</h2>
        <p style={{color: '#e74c3c', fontSize: '1.1rem', marginBottom: '1.5rem'}}>{error}</p>
        <button onClick={fetchCourses} style={{...styles.enrollBtn, width: 'auto', padding: '0.75rem 2rem'}}>
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Courses</h1>

      {courses.length === 0 ? (
        <p>No courses available yet.</p>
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
                <p><strong>Start:</strong> {new Date(course.start_date).toLocaleDateString()}</p>
                <p><strong>End:</strong> {new Date(course.end_date).toLocaleDateString()}</p>
              </div>

              <div style={styles.actions}>
                <Link to={`/courses/${course.id}`} style={styles.linkBtn}>
                  View Details
                </Link>
                {isStudent() && (
                  <button
                    onClick={() => handleEnroll(course.id)}
                    style={styles.enrollBtn}
                  >
                    Enroll
                  </button>
                )}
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
    minHeight: '60px',
  },
  info: {
    fontSize: '0.9rem',
    color: '#34495e',
    marginBottom: '1rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  linkBtn: {
    flex: 1,
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
    textAlign: 'center',
    cursor: 'pointer',
  },
  enrollBtn: {
    flex: 1,
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default Courses;
