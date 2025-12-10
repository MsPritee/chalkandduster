import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, User } from 'lucide-react';
import { db } from "../firebase.ts";
import { collection, query, where, getDocs } from "firebase/firestore";

const TeacherLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Query users collection for teacher with matching email and password
      const q = query(
        collection(db, "users"),
        where("email", "==", email),
        where("password", "==", password),
        where("role", "==", "teacher"),
        where("active", "==", true)
      );

      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        // Teacher found and authenticated
        const teacherDoc = querySnapshot.docs[0];
        const teacherData = teacherDoc.data();

        localStorage.setItem('teacherAuthenticated', 'true');
        localStorage.setItem('teacherUser', JSON.stringify({
          id: teacherDoc.id,
          name: teacherData.name,
          email: teacherData.email,
          role: teacherData.role,
          departmentId: teacherData.departmentId,
          assignedCourses: teacherData.assignedCourses
        }));

        navigate('/teacher/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <GraduationCap className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900">Teacher Login</h1>
              <p className="text-gray-600 mt-2">Access your teaching dashboard</p>
            </div>

            <form onSubmit={handleLogin}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2">
                    <User className="h-5 w-5 text-gray-400 mr-2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
                  <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2">
                    <div className="h-5 w-5 text-gray-400 mr-2">🔒</div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full outline-none"
                      required
                    />
                  </div>
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-green-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 mt-6"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="text-center mt-6">
              <button
                onClick={() => navigate('/')}
                className="text-green-600 hover:text-green-800 text-sm"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherLogin;