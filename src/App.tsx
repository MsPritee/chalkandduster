import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './components/global/theme/ThemeProvider';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import Footer from './components/Footer';
import Loader from './components/Loader';
import KeyboardShortcutsHelp from './components/KeyboardShortcutsHelp';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Subscribe from './pages/Subscribe';
import NotesPage from './pages/NotesPage';
import TopicPage from './pages/TopicPage';
import Quiz from './pages/Quiz';
import ExamList from './pages/ExamList';
import Exam from './pages/Exam';
import AdminLogin from './pages/AdminLogin';
import AdminSetup from './pages/AdminSetup';
import TeacherLogin from './pages/TeacherLogin';
import StudentLogin from './pages/StudentLogin';

// Lazy loaded dashboard pages
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const StudentDashboard = lazy(() => import('./pages/StudentDashboard'));

function AppContent() {
  const navigate = useNavigate();

  const shortcuts = [
    { key: 'h', ctrlKey: true, action: () => navigate('/'), description: 'Navigate to Home' },
    { key: 'a', ctrlKey: true, action: () => navigate('/about'), description: 'Navigate to About' },
    { key: 'n', ctrlKey: true, action: () => navigate('/notes'), description: 'Navigate to Notes' },
    { key: 'q', ctrlKey: true, action: () => navigate('/quiz'), description: 'Navigate to Quiz' },
    { key: 'c', ctrlKey: true, action: () => navigate('/contact'), description: 'Navigate to Contact' },
  ];

  useKeyboardNavigation(shortcuts);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Skip Links */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-white px-4 py-2 rounded-md z-50"
        data-skip-link
      >
        Skip to main content
      </a>
      <a 
        href="#navigation" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-white px-4 py-2 rounded-md z-50 mt-12"
        data-skip-link
      >
        Skip to navigation
      </a>
      
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/notes/:topic" element={<TopicPage />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/exam" element={<ExamList />} />
          <Route path="/exam/:examId" element={<Exam />} />
          <Route path="/admin/setup" element={<AdminSetup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={
            <Suspense fallback={<Loader size="lg" message="Loading admin dashboard..." />}>
              <AdminDashboard />
            </Suspense>
          } />
          <Route path="/teacher/login" element={<TeacherLogin />} />
          <Route path="/teacher/dashboard" element={
            <Suspense fallback={<Loader size="lg" message="Loading teacher dashboard..." />}>
              <TeacherDashboard />
            </Suspense>
          } />
          <Route path="/student/login" element={<StudentLogin />} />
          <Route path="/student/dashboard" element={
            <Suspense fallback={<Loader size="lg" message="Loading student dashboard..." />}>
              <StudentDashboard />
            </Suspense>
          } />
          <Route path="/contact" element={<Contact />} />
          <Route path="/subscribe" element={<Subscribe />} />
        </Routes>
      </main>
      <Footer />
      <KeyboardShortcutsHelp />
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <Router>
          <AppContent />
        </Router>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;