import { useState, useEffect } from 'react';
import { assignmentsAPI } from '../api/services';
import { Link } from 'react-router-dom';

const MySubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      console.log('Fetching my submissions');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await assignmentsAPI.getMySubmissions();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const submissionsData = response.data.results || response.data;
      setSubmissions(Array.isArray(submissionsData) ? submissionsData : []);
      console.log('Submissions loaded:', submissionsData.length);
    } catch (err) {
      console.error('Error fetching submissions:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load submissions';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#2ecc71';
      case 'rejected':
        return '#e74c3c';
      case 'pending':
      default:
        return '#f39c12';
    }
  };

  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Your Submissions...</h2>
        <p>Please wait...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Error Loading Submissions</h2>
        <p style={{color: '#e74c3c', fontSize: '1.1rem', marginBottom: '1.5rem'}}>{error}</p>
        <button 
          onClick={fetchSubmissions} 
          style={{backgroundColor: '#3498db', color: 'white', padding: '0.75rem 2rem', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
        >
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Submissions</h1>

      {submissions.length === 0 ? (
        <div style={styles.emptyState}>
          <p>You haven't submitted any assignments yet.</p>
          <Link to="/my-courses" style={styles.browseLink}>
            View My Courses
          </Link>
        </div>
      ) : (
        <div style={styles.list}>
          {submissions.map((submission) => (
            <div key={submission.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <h3 style={styles.assignmentTitle}>
                    {submission.assignment?.title || 'Assignment'}
                  </h3>
                  <p style={styles.courseInfo}>
                    Course: {submission.assignment?.course?.title || 'N/A'}
                  </p>
                </div>
                <div
                  style={{
                    ...styles.statusBadge,
                    backgroundColor: getStatusColor(submission.status),
                  }}
                >
                  {getStatusText(submission.status)}
                </div>
              </div>

              <div style={styles.cardBody}>
                <p style={styles.submissionContent}>
                  {submission.content.substring(0, 150)}
                  {submission.content.length > 150 ? '...' : ''}
                </p>

                <div style={styles.info}>
                  <p><strong>Submitted:</strong> {new Date(submission.submitted_at).toLocaleString()}</p>
                  {submission.score !== null && (
                    <p><strong>Score:</strong> {submission.score} / {submission.assignment?.max_score || 100}</p>
                  )}
                  {submission.reviewed_at && (
                    <p><strong>Reviewed:</strong> {new Date(submission.reviewed_at).toLocaleString()}</p>
                  )}
                  {submission.reviewed_by && (
                    <p><strong>Reviewed by:</strong> {submission.reviewed_by.username}</p>
                  )}
                </div>

                {submission.feedback && (
                  <div style={styles.feedback}>
                    <strong>Feedback:</strong>
                    <p>{submission.feedback}</p>
                  </div>
                )}
              </div>

              <div style={styles.cardFooter}>
                <Link 
                  to={`/submissions/${submission.id}`}
                  style={styles.viewBtn}
                >
                  View Details
                </Link>
                {submission.status === 'rejected' && (
                  <Link 
                    to={`/assignments/${submission.assignment.id}/resubmit`}
                    style={styles.resubmitBtn}
                  >
                    Resubmit
                  </Link>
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
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  cardHeader: {
    padding: '1.5rem',
    borderBottom: '1px solid #ecf0f1',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  assignmentTitle: {
    color: '#2c3e50',
    marginBottom: '0.5rem',
  },
  courseInfo: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  statusBadge: {
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  cardBody: {
    padding: '1.5rem',
  },
  submissionContent: {
    color: '#34495e',
    marginBottom: '1rem',
    lineHeight: '1.6',
  },
  info: {
    fontSize: '0.9rem',
    color: '#7f8c8d',
    marginBottom: '1rem',
  },
  feedback: {
    backgroundColor: '#fff3cd',
    padding: '1rem',
    borderRadius: '4px',
    borderLeft: '4px solid #f39c12',
  },
  cardFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#f8f9fa',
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
  resubmitBtn: {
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

export default MySubmissions;
