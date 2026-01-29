import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { activitiesAPI, coursesAPI, assignmentsAPI } from '../api/services';

const Debug = () => {
  const { user } = useContext(AuthContext);
  const [results, setResults] = useState({});
  const [testing, setTesting] = useState(false);

  const testAPI = async (name, apiCall) => {
    try {
      const response = await apiCall();
      return { success: true, data: response.data, count: response.data?.length || 'N/A' };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || error.response?.data?.error || error.message 
      };
    }
  };

  const runAllTests = async () => {
    setTesting(true);
    const testResults = {};

    console.log('=== Starting API Tests ===');

    // Test Activities API
    testResults.activities = await testAPI('Activities List', () => activitiesAPI.getAll());
    
    // Test Courses API
    testResults.courses = await testAPI('Courses List', () => coursesAPI.getAll());
    
    // Test My Activities
    testResults.myActivities = await testAPI('My Activities', () => activitiesAPI.getMyActivities());
    
    // Test My Courses
    testResults.myCourses = await testAPI('My Courses', () => coursesAPI.getMyCourses());
    
    // Test Assignments
    testResults.assignments = await testAPI('Assignments', () => assignmentsAPI.getAll());
    
    // Test My Submissions
    testResults.mySubmissions = await testAPI('My Submissions', () => assignmentsAPI.getMySubmissions());

    console.log('=== Test Results ===', testResults);
    setResults(testResults);
    setTesting(false);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Debug & Diagnostic Tool</h1>

      <div style={styles.card}>
        <h2>User Information</h2>
        <div style={styles.info}>
          <p><strong>Logged in:</strong> {user ? 'Yes' : 'No'}</p>
          {user && (
            <>
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
            </>
          )}
          <p><strong>Access Token:</strong> {localStorage.getItem('accessToken') ? 'Present ✓' : 'Missing ✗'}</p>
          <p><strong>Refresh Token:</strong> {localStorage.getItem('refreshToken') ? 'Present ✓' : 'Missing ✗'}</p>
        </div>
      </div>

      <div style={styles.card}>
        <h2>API Tests</h2>
        <button 
          onClick={runAllTests} 
          disabled={testing}
          style={styles.testBtn}
        >
          {testing ? 'Testing...' : 'Run All API Tests'}
        </button>

        {Object.keys(results).length > 0 && (
          <div style={styles.results}>
            <h3>Test Results:</h3>
            {Object.entries(results).map(([key, result]) => (
              <div key={key} style={styles.resultItem}>
                <strong>{key}:</strong> 
                {result.success ? (
                  <span style={styles.success}> ✓ Success (Count: {result.count})</span>
                ) : (
                  <span style={styles.error}> ✗ Error: {result.error}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={styles.card}>
        <h3>Browser Console</h3>
        <p>Open your browser's developer tools (F12) and check the Console tab for detailed logs.</p>
        <p>Look for:</p>
        <ul>
          <li>Red error messages</li>
          <li>"Access Token:" messages</li>
          <li>"API Response:" messages</li>
        </ul>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2rem',
  },
  title: {
    color: '#2c3e50',
    marginBottom: '2rem',
  },
  card: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
    marginBottom: '2rem',
  },
  info: {
    fontSize: '1rem',
    lineHeight: '2',
  },
  testBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1rem 2rem',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
    width: '100%',
  },
  results: {
    marginTop: '2rem',
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px',
  },
  resultItem: {
    padding: '0.5rem 0',
    borderBottom: '1px solid #ecf0f1',
  },
  success: {
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  error: {
    color: '#e74c3c',
    fontWeight: 'bold',
  },
};

export default Debug;
