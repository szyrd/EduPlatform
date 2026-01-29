import { useState, useEffect } from 'react';
import { activitiesAPI } from '../api/services';
import { Link } from 'react-router-dom';

const Activities = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      console.log('Fetching activities list');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await activitiesAPI.getAll();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const activitiesData = response.data.results || response.data;
      setActivities(Array.isArray(activitiesData) ? activitiesData : []);
      console.log('Activities loaded:', activitiesData.length);
    } catch (err) {
      console.error('Error fetching activities:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load activities';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (activityId) => {
    try {
      console.log('Registering for activity:', activityId);
      await activitiesAPI.register(activityId);
      alert('Successfully registered for activity!');
      fetchActivities();
    } catch (err) {
      console.error('Error registering:', err);
      alert(err.response?.data?.error || 'Failed to register');
    }
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={styles.loadingCard}>
        <h2>Loading Activities...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={styles.errorCard}>
        <h2>Error Loading Activities</h2>
        <p style={styles.errorMessage}>{error}</p>
        <button onClick={fetchActivities} style={styles.retryBtn}>
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Activities</h1>

      {activities.length === 0 ? (
        <p>No activities available yet.</p>
      ) : (
        <div style={styles.grid}>
          {activities.map((activity) => (
            <div key={activity.id} style={styles.card}>
              <h3 style={styles.cardTitle}>{activity.title}</h3>
              <p style={styles.description}>{activity.description}</p>
              
              <div style={styles.info}>
                <p><strong>Start:</strong> {new Date(activity.start_date).toLocaleDateString()}</p>
                <p><strong>End:</strong> {new Date(activity.end_date).toLocaleDateString()}</p>
                <p><strong>Participants:</strong> {activity.registration_count} 
                  {activity.max_participants > 0 ? ` / ${activity.max_participants}` : ' (Unlimited)'}
                </p>
              </div>

              <div style={styles.actions}>
                <Link to={`/activities/${activity.id}`} style={styles.linkBtn}>
                  View Details
                </Link>
                <button
                  onClick={() => handleRegister(activity.id)}
                  style={styles.registerBtn}
                  disabled={activity.is_full}
                >
                  {activity.is_full ? 'Full' : 'Register'}
                </button>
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
  registerBtn: {
    flex: 1,
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.75rem',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loadingCard: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  errorCard: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '8px',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
  },
  errorMessage: {
    color: '#e74c3c',
    fontSize: '1.1rem',
    marginBottom: '1.5rem',
  },
  retryBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.75rem 2rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
};

export default Activities;
