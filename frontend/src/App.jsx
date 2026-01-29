import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import ErrorBoundary from './components/ErrorBoundary';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Activities from './pages/Activities';
import Courses from './pages/Courses';
import MyActivities from './pages/MyActivities';
import MyCourses from './pages/MyCourses';
import CreateActivity from './pages/CreateActivity';
import CreateCourse from './pages/CreateCourse';
import MySubmissions from './pages/MySubmissions';
import PendingSubmissions from './pages/PendingSubmissions';
import ActivityDetail from './pages/ActivityDetail';
import CourseDetail from './pages/CourseDetail';
import SubmitAssignment from './pages/SubmitAssignment';
import Debug from './pages/Debug';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <div style={{ minHeight: '100vh', backgroundColor: '#ecf0f1', width: '100%' }}>
            <Navbar />
            <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route 
              path="/" 
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/activities" 
              element={
                <PrivateRoute>
                  <Activities />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/courses" 
              element={
                <PrivateRoute>
                  <Courses />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/my-activities" 
              element={
                <PrivateRoute>
                  <MyActivities />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/my-courses" 
              element={
                <PrivateRoute>
                  <MyCourses />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/create-activity" 
              element={
                <PrivateRoute>
                  <CreateActivity />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/create-course" 
              element={
                <PrivateRoute>
                  <CreateCourse />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/my-submissions" 
              element={
                <PrivateRoute>
                  <MySubmissions />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/pending-submissions" 
              element={
                <PrivateRoute>
                  <PendingSubmissions />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/activities/:id" 
              element={
                <PrivateRoute>
                  <ActivityDetail />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/courses/:id" 
              element={
                <PrivateRoute>
                  <CourseDetail />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/assignments/:id/submit" 
              element={
                <PrivateRoute>
                  <SubmitAssignment />
                </PrivateRoute>
              } 
            />
            
            <Route 
              path="/debug" 
              element={
                <PrivateRoute>
                  <Debug />
                </PrivateRoute>
              } 
            />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
    </ErrorBoundary>
  );
}

export default App;
