import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentsAPI } from '../api/services';
import { AuthContext } from '../context/AuthContext';

const SubmitAssignment = () => {
  const { id } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [formData, setFormData] = useState({
    content: '',
    file: null,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { isStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isStudent()) {
      navigate('/');
      return;
    }
    fetchAssignment();
  }, [id]);

  const fetchAssignment = async () => {
    try {
      console.log('Fetching assignment:', id);
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await assignmentsAPI.getById(id);
      console.log('Assignment loaded:', response.data);
      setAssignment(response.data);
    } catch (err) {
      console.error('Error fetching assignment:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load assignment';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    if (e.target.name === 'file') {
      setFormData({
        ...formData,
        file: e.target.files[0],
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      console.log('Submitting assignment:', id);
      
      const submissionData = {
        assignment: id,
        content: formData.content,
      };

      await assignmentsAPI.submit(submissionData);
      alert('Assignment submitted successfully!');
      navigate('/my-submissions');
    } catch (err) {
      console.error('Error submitting assignment:', err);
      const errorMsg = err.response?.data?.error || 
                      err.response?.data?.detail || 
                      'Failed to submit assignment';
      setError(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div style={styles.container}>Loading...</div>;
  if (error && !assignment) return <div style={styles.container}>{error}</div>;
  if (!assignment) return <div style={styles.container}>Assignment not found</div>;

  return (
    <div style={styles.container}>
      <button 
        onClick={() => navigate(`/courses/${assignment.course?.id}`)} 
        style={styles.backBtn}
      >
        ← Back to Course
      </button>

      <div style={styles.card}>
        <h1 style={styles.title}>Submit Assignment</h1>
        
        <div style={styles.assignmentInfo}>
          <h2 style={styles.assignmentTitle}>{assignment.title}</h2>
          <p style={styles.courseInfo}>
            Course: {assignment.course?.title || 'N/A'}
          </p>
          <p style={styles.description}>{assignment.description}</p>
          
          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <strong>Due Date:</strong>
              <p style={styles.dueDate}>
                {new Date(assignment.due_date).toLocaleString()}
              </p>
            </div>
            <div style={styles.infoItem}>
              <strong>Max Score:</strong>
              <p>{assignment.max_score}</p>
            </div>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Your Answer / Solution *</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              rows="10"
              style={styles.textarea}
              placeholder="Write your answer or solution here..."
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Attach File (Optional)</label>
            <input
              type="file"
              name="file"
              onChange={handleChange}
              style={styles.fileInput}
            />
            <p style={styles.hint}>
              You can attach supporting files like code, documents, images, etc.
            </p>
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={() => navigate(`/courses/${assignment.course?.id}`)}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={styles.submitBtn}
            >
              {submitting ? 'Submitting...' : 'Submit Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '900px',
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
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  title: {
    color: '#2c3e50',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '2px solid #ecf0f1',
  },
  assignmentInfo: {
    marginBottom: '2rem',
    padding: '1.5rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
  },
  assignmentTitle: {
    color: '#2c3e50',
    marginBottom: '0.5rem',
  },
  courseInfo: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    marginBottom: '1rem',
  },
  description: {
    color: '#34495e',
    lineHeight: '1.6',
    marginBottom: '1rem',
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
    marginTop: '1rem',
  },
  infoItem: {
    padding: '0.75rem',
    backgroundColor: 'white',
    borderRadius: '4px',
  },
  dueDate: {
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  error: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    color: '#34495e',
    fontWeight: 'bold',
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  fileInput: {
    padding: '0.5rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  hint: {
    fontSize: '0.85rem',
    color: '#7f8c8d',
    marginTop: '0.5rem',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
    marginTop: '1rem',
  },
  cancelBtn: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
  submitBtn: {
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.75rem 2rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};

export default SubmitAssignment;
