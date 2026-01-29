import { useState, useEffect } from 'react';
import { activitiesAPI } from '../api/services';
import { Link } from 'react-router-dom';

const MyActivities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyActivities();
  }, []);

  const fetchMyActivities = async () => {
    try {
      console.log('Fetching my activities');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await activitiesAPI.getMyActivities();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const activitiesData = response.data.results || response.data;
      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      console.log('My activities loaded:', activitiesData.length);
    } catch (err) {
      console.error('Error fetching my activities:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load activities';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Your Activities...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Error Loading Activities</h2>
        <p style={{color: '#e74c3c', fontSize: '1.1rem', marginBottom: '1.5rem'}}>{error}</p>
        <button onClick={fetchMyActivities} style={styles.registerBtn}>
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Activities</h1>

      {activities.length === 0 ? (
        <div style={styles.emptyState}>
          <p>You haven't registered for any activities yet.</p>
          <Link to="/activities" style={styles.browseLink}>
            Browse Activities
          </Link>
        </div>
      ) : (
        <div style={styles.grid}>
          {activities.map((activity) => (
            <div key={activity.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{activity.title}</h3>
              <p style={styles.description}>{activity.description}</p>
              
              <div style={styles.info}>
                <p><strong>Start:</strong> {new Date(activity.start_date).toLocaleDateString()}</p>
                <p><strong>End:</strong> {new Date(activity.end_date).toLocaleDateString()}</p>
              </div>

              <div style={styles.actions}>
                <Link to={`/activities/${activity.id}`} style={styles.viewBtn}>
                  View Details
                </Link>
                <Link to={`/courses?activity=${activity.id}`} style={styles.coursesBtn}>
                  View Courses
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
  coursesBtn: {
    flex: 1,
    backgroundColor: '#9b59b6',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    textDecoration: 'none',
    textAlign: 'center',
  },
};

export default MyActivities;
