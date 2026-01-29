import api from './axios';

// Auth API
export const authAPI = {
  register: (userData) => {
    console.log('Registering user:', userData.username);
    return api.post('/users/register/', userData);
  },
  login: (credentials) => {
    console.log('Logging in user:', credentials.username);
    return api.post('/users/login/', credentials);
  },
  getProfile: () => {
    console.log('Fetching user profile');
    return api.get('/users/profile/');
  },
  updateProfile: (userData) => {
    console.log('Updating user profile');
    return api.put('/users/profile/', userData);
  },
};

// Activities API
export const activitiesAPI = {
  getAll: () => {
    console.log('Fetching all activities');
    return api.get('/activities/');
  },
  getById: (id) => {
    console.log('Fetching activity:', id);
    return api.get(`/activities/${id}/`);
  },
  create: (activityData) => {
    console.log('Creating activity:', activityData.title);
    return api.post('/activities/create/', activityData);
  },
  register: (activityId) => {
    console.log('Registering for activity:', activityId);
    return api.post('/activities/register/', { activity: activityId });
  },
  getMyActivities: () => {
    console.log('Fetching my activities');
    return api.get('/activities/my-activities/');
  },
  getMyRegistrations: () => {
    console.log('Fetching my registrations');
    return api.get('/activities/my-registrations/');
  },
};

// Courses API
export const coursesAPI = {
  getAll: (activityId = null) => {
    console.log('Fetching courses', activityId ? `for activity ${activityId}` : '');
    const url = activityId ? `/courses/?activity=${activityId}` : '/courses/';
    return api.get(url);
  },
  getById: (id) => {
    console.log('Fetching course:', id);
    return api.get(`/courses/${id}/`);
  },
  create: (courseData) => {
    console.log('Creating course:', courseData.title);
    return api.post('/courses/create/', courseData);
  },
  enroll: (courseId) => {
    console.log('Enrolling in course:', courseId);
    return api.post('/courses/enroll/', { course: courseId });
  },
  getMyCourses: () => {
    console.log('Fetching my courses');
    return api.get('/courses/my-courses/');
  },
  getEnrollments: (courseId) => {
    console.log('Fetching enrollments for course:', courseId);
    return api.get(`/courses/${courseId}/enrollments/`);
  },
};

// Assignments API
export const assignmentsAPI = {
  getAll: (courseId = null) => {
    console.log('Fetching assignments', courseId ? `for course ${courseId}` : '');
    const url = courseId ? `/assignments/?course=${courseId}` : '/assignments/';
    return api.get(url);
  },
  getById: (id) => {
    console.log('Fetching assignment:', id);
    return api.get(`/assignments/${id}/`);
  },
  create: (assignmentData) => {
    console.log('Creating assignment:', assignmentData.title);
    return api.post('/assignments/create/', assignmentData);
  },
  submit: (submissionData) => {
    console.log('Submitting assignment:', submissionData.assignment);
    return api.post('/assignments/submit/', submissionData);
  },
  getMySubmissions: (assignmentId = null) => {
    console.log('Fetching my submissions');
    const url = assignmentId ? `/assignments/my-submissions/?assignment=${assignmentId}` : '/assignments/my-submissions/';
    return api.get(url);
  },
  getSubmissionById: (id) => {
    console.log('Fetching submission:', id);
    return api.get(`/assignments/submissions/${id}/`);
  },
  updateSubmission: (id, submissionData) => {
    console.log('Updating submission:', id);
    return api.put(`/assignments/submissions/${id}/update/`, submissionData);
  },
  getPendingSubmissions: () => {
    console.log('Fetching pending submissions');
    return api.get('/assignments/pending-submissions/');
  },
  reviewSubmission: (id, reviewData) => {
    console.log('Reviewing submission:', id);
    return api.patch(`/assignments/submissions/${id}/review/`, reviewData);
  },
};

export default api;
