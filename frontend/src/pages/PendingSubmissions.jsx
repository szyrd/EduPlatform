import { useState, useEffect, useContext } from 'react';
import { assignmentsAPI } from '../api/services';
import { AuthContext } from '../context/AuthContext';

const PendingSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState(null);

  const { isCurator } = useContext(AuthContext);

  useEffect(() => {
    fetchPendingSubmissions();
  }, []);

  const fetchPendingSubmissions = async () => {
    try {
      console.log('Fetching pending submissions');
      console.log('Access Token:', localStorage.getItem('accessToken') ? 'Present' : 'Missing');
      const response = await assignmentsAPI.getPendingSubmissions();
      console.log('API Response:', response.data);
      
      // Handle paginated response (DRF pagination)
      const submissionsData = response.data.results || response.data;
      setSubmissions(Array.isArray(submissionsData) ? submissionsData : []);
      console.log('Pending submissions loaded:', submissionsData.length);
    } catch (err) {
      console.error('Error fetching pending submissions:', err);
      console.error('Error details:', err.response?.data);
      const errorMsg = err.response?.data?.detail || err.response?.data?.error || err.message || 'Failed to load pending submissions';
      setError(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (submissionId, status, score, feedback) => {
    if (!isCurator()) {
      alert('Only curators can review submissions');
      return;
    }

    try {
      console.log('Reviewing submission:', submissionId, status);
      setReviewingId(submissionId);
      
      await assignmentsAPI.reviewSubmission(submissionId, {
        status,
        score: score || null,
        feedback: feedback || '',
      });

      alert('Submission reviewed successfully!');
      fetchPendingSubmissions();
    } catch (err) {
      console.error('Error reviewing submission:', err);
      alert(err.response?.data?.error || 'Failed to review submission');
    } finally {
      setReviewingId(null);
    }
  };

  const showReviewModal = (submission) => {
    const status = window.confirm('Approve this submission?\n\nClick OK to Approve, Cancel to Reject');
    const statusValue = status ? 'approved' : 'rejected';
    
    const score = prompt(`Enter score (max: ${submission.assignment?.max_score || 100}):`);
    const feedback = prompt('Enter feedback (required for rejection):');

    if (!status && !feedback) {
      alert('Feedback is required when rejecting a submission');
      return;
    }

    handleReview(submission.id, statusValue, score, feedback);
  };

  if (loading) return (
    <div style={styles.container}>
      <div style={{...styles.card, textAlign: 'center', padding: '3rem'}}>
        <h2>Loading Pending Submissions...</h2>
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
          onClick={fetchPendingSubmissions}
          style={{backgroundColor: '#3498db', color: 'white', padding: '0.75rem 2rem', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
        >
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Pending Submissions Review</h1>

      {submissions.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No pending submissions to review.</p>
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
                  <p style={styles.studentInfo}>
                    Student: <strong>{submission.student?.username || 'Unknown'}</strong>
                  </p>
                  <p style={styles.courseInfo}>
                    Course: {submission.assignment?.course?.title || 'N/A'}
                  </p>
                </div>
                <div style={styles.statusBadge}>
                  Pending Review
                </div>
              </div>

              <div style={styles.cardBody}>
                <div style={styles.contentSection}>
                  <strong>Submission Content:</strong>
                  <p style={styles.submissionContent}>{submission.content}</p>
                </div>

                {submission.file && (
                  <div style={styles.fileSection}>
                    <strong>Attached File:</strong>
                    <a href={submission.file} target="_blank" rel="noopener noreferrer" style={styles.fileLink}>
                      View File
                    </a>
                  </div>
                )}

                <div style={styles.info}>
                  <p><strong>Submitted:</strong> {new Date(submission.submitted_at).toLocaleString()}</p>
                  <p><strong>Max Score:</strong> {submission.assignment?.max_score || 100}</p>
                  <p><strong>Due Date:</strong> {new Date(submission.assignment?.due_date).toLocaleString()}</p>
                </div>
              </div>

              <div style={styles.cardFooter}>
                <button
                  onClick={() => showReviewModal(submission)}
                  disabled={reviewingId === submission.id}
                  style={styles.reviewBtn}
                >
                  {reviewingId === submission.id ? 'Processing...' : 'Review Submission'}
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
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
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
  studentInfo: {
    color: '#34495e',
    fontSize: '1rem',
    marginBottom: '0.25rem',
  },
  courseInfo: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
  },
  statusBadge: {
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    backgroundColor: '#f39c12',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  cardBody: {
    padding: '1.5rem',
  },
  contentSection: {
    marginBottom: '1.5rem',
  },
  submissionContent: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '4px',
    marginTop: '0.5rem',
    color: '#34495e',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap',
  },
  fileSection: {
    marginBottom: '1.5rem',
  },
  fileLink: {
    display: 'inline-block',
    marginTop: '0.5rem',
    color: '#3498db',
    textDecoration: 'none',
  },
  info: {
    fontSize: '0.9rem',
    color: '#7f8c8d',
    borderTop: '1px solid #ecf0f1',
    paddingTop: '1rem',
  },
  cardFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#f8f9fa',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  reviewBtn: {
    backgroundColor: '#2ecc71',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
};

export default PendingSubmissions;
