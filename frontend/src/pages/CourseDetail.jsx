import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { coursesAPI, assignmentsAPI } from '../api/services';
import { AuthContext } from '../context/AuthContext';

const CourseDetail = () => {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourseDetail();
    fetchAssignments();
  }, [id]);

  const fetchCourseDetail = async () => {
    try {
      console.log('Fetching course detail:', id);
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await coursesAPI.getById(id);
      console.log('Course detail loaded:', response.data);
      setCourse(response.data);
    } catch (err) {
      console.error('Error fetching course:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load course';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      console.log('Fetching assignments for course:', id);
      const response = await assignmentsAPI.getAll(id);
      console.log('Assignments API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const assignmentsData = response.data.results || response.data;
      setAssignments(Array.isArray(assignmentsData) ? assignmentsData : []);
      console.log('Assignments loaded:', assignmentsData.length);
    } catch (err) {
      console.error('Error fetching assignments:', err);
      console.error('Error details:', err.response?.data);
    }
  };

  const handleEnroll = async () => {
    try {
      await coursesAPI.enroll(id);
      alert('Successfully enrolled!');
      fetchCourseDetail();
    } catch (err) {
      console.error('Error enrolling:', err);
      alert(err.response?.data?.error || 'Failed to enroll');
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Course Details...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Error Loading Course</h2>
        <p style={{color: '#e74c3c', fontSize: '1.1rem', marginBottom: '1.5rem'}}>{error}</p>
        <button 
          onClick={() => navigate(-1)}
          style={{backgroundColor: '#3498db', color: 'white', padding: '0.75rem 2rem', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '1rem'}}
        >
          Go Back
        </button>
        <button 
          onClick={fetchCourseDetail}
          style={{backgroundColor: '#2ecc71', color: 'white', padding: '0.75rem 2rem', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
        >
          Retry
        </button>
      </div>
    </div>
  );
  
  if (!course) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Course not found</h2>
        <button 
          onClick={() => navigate('/courses')}
          style={{backgroundColor: '#3498db', color: 'white', padding: '0.75rem 2rem', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
        >
          View All Courses
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <button onClick={() => navigate('/courses')} style={styles.backBtn}>
        ← Back to Courses
      </button>

      <div style={styles.card}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{course.title}</h1>
            <p style={styles.instructor}>
              Instructor: {course.instructor?.username || 'TBA'}
            </p>
            <p style={styles.activity}>
              Activity: {course.activity?.title || 'N/A'}
            </p>
          </div>
          {course.is_active && (
            <span style={styles.activeBadge}>Active</span>
          )}
        </div>

        <div style={styles.content}>
          <h3>Description</h3>
          <p style={styles.description}>{course.description}</p>

          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <strong>Start Date:</strong>
              <p>{new Date(course.start_date).toLocaleString()}</p>
            </div>
            <div style={styles.infoItem}>
              <strong>End Date:</strong>
              <p>{new Date(course.end_date).toLocaleString()}</p>
            </div>
            <div style={styles.infoItem}>
              <strong>Students Enrolled:</strong>
              <p>{course.student_count}</p>
            </div>
          </div>

          {isStudent() && (
            <button onClick={handleEnroll} style={styles.enrollBtn}>
              Enroll in Course
            </button>
          )}
        </div>
      </div>

      <div style={styles.assignmentsSection}>
        <h2 style={styles.sectionTitle}>Assignments</h2>
        
        {assignments.length === 0 ? (
          <p style={styles.noAssignments}>No assignments available yet.</p>
        ) : (
          <div style={styles.assignmentList}>
            {assignments.map((assignment) => (
              <div key={assignment.id} style={styles.assignmentCard}>
                <div style={styles.assignmentHeader}>
                  <h3 style={styles.assignmentTitle}>{assignment.title}</h3>
                  <span style={styles.scoreBadge}>
                    Max Score: {assignment.max_score}
                  </span>
                </div>
                <p style={styles.assignmentDesc}>
                  {assignment.description}
                </p>
                <div style={styles.assignmentFooter}>
                  <p style={styles.dueDate}>
                    Due: {new Date(assignment.due_date).toLocaleString()}
                  </p>
                  {isStudent() && (
                    <Link
                      to={`/assignments/${assignment.id}/submit`}
                      style={styles.submitLink}
                    >
                      Submit Assignment
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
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
  backBtn: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.5rem 1rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    marginBottom: '1rem',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  header: {
    padding: '2rem',
    borderBottom: '1px solid #ecf0f1',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    color: '#2c3e50',
    marginBottom: '0.5rem',
  },
  instructor: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    marginBottom: '0.25rem',
  },
  activity: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  activeBadge: {
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontWeight: 'bold',
  },
  content: {
    padding: '2rem',
  },
  description: {
    color: '#34495e',
    lineHeight: '1.8',
    marginBottom: '2rem',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  infoItem: {
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  enrollBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    width: '100%',
  },
  assignmentsSection: {
    marginTop: '3rem',
  },
  sectionTitle: {
    color: '#2c3e50',
    marginBottom: '1.5rem',
  },
  noAssignments: {
    textAlign: 'center',
    color: '#7f8c8d',
    padding: '2rem',
    backgroundColor: 'white',
    borderRadius: '8px',
  },
  assignmentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  assignmentCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  assignmentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  assignmentTitle: {
    color: '#2c3e50',
    fontSize: '1.2rem',
  },
  scoreBadge: {
    backgroundColor: '#e67e22',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  assignmentDesc: {
    color: '#7f8c8d',
    marginBottom: '1rem',
  },
  assignmentFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDate: {
    color: '#e74c3c',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  submitLink: {
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.5rem 1.5rem',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
};

export default CourseDetail;
