import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { coursesAPI, activitiesAPI } from '../api/services';
import { AuthContext } from '../context/AuthContext';

const CreateCourse = () => {
  const [activities, setActivities] = useState([]);
  const [formData, setFormData] = useState({
    activity: '',
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    is_active: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { isManager, isCurator } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      console.log('Fetching activities for course creation');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await activitiesAPI.getAll();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const activitiesData = response.data.results || response.data;
      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      console.log('Activities count:', activitiesData.length);
    } catch (err) {
      console.error('Error fetching activities:', err);
      console.error('Error details:', err.response?.data);
      setError('Failed to load activities. ' + (err.response?.data?.detail || err.message));
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isManager() && !isCurator()) {
      setError('Only managers and curators can create courses');
      return;
    }

    setError('');
    setLoading(true);

    try {
      console.log('Creating course:', formData);
      const response = await coursesAPI.create(formData);
      console.log('Course created:', response.data);
      alert('Course created successfully!');
      navigate('/courses');
    } catch (err) {
      console.error('Error creating course:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.error || err.response?.data?.detail || 
                       JSON.stringify(err.response?.data) || err.message || 'Failed to create course';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Create New Course</h1>

        {error && <div style={styles.error}>{error}</div>}
        
        {activities.length === 0 && (
          <div style={styles.warning}>
            <p>⚠️ Loading activities... If no activities appear, please create an activity first.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Activity *</label>
            <select
              name="activity"
              value={formData.activity}
              onChange={handleChange}
              required
              style={styles.input}
            >
              <option value="">Select an activity</option>
              {activities.map((activity) => (
                <option key={activity.id} value={activity.id}>
                  {activity.title}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Course Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              style={styles.input}
              placeholder="Course title"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              style={styles.textarea}
              placeholder="Course description"
            />
          </div>

          <div style={styles.row}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Start Date *</label>
              <input
                type="datetime-local"
                name="start_date"
                value={formData.start_date}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>End Date *</label>
              <input
                type="datetime-local"
                name="end_date"
                value={formData.end_date}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.checkboxGroup}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                name="is_active"
                checked={formData.is_active}
                onChange={handleChange}
                style={styles.checkbox}
              />
              <span>Active</span>
            </label>
          </div>

          <div style={styles.actions}>
            <button 
              type="button" 
              onClick={() => navigate('/courses')}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              style={styles.submitBtn}
            >
              {loading ? 'Creating...' : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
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
  },
  error: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  warning: {
    backgroundColor: '#f39c12',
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
    flex: 1,
  },
  label: {
    marginBottom: '0.5rem',
    color: '#34495e',
    fontWeight: 'bold',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  row: {
    display: 'flex',
    gap: '1rem',
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    cursor: 'pointer',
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
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
};

export default CreateCourse;
