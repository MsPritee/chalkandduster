import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, Users, BookOpen } from 'lucide-react';
import { db } from "../firebase.ts";
import { collection, getDocs, query, where } from "firebase/firestore";
import Loader from '../components/Loader';

const ExamList: React.FC = () => {
  const navigate = useNavigate();
  const [availableExams, setAvailableExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExams = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "exams"));
        const examList: any[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          examList.push({
            id: doc.id,
            ...data,
            startTime: data.startTime.toDate(),
            endTime: data.endTime.toDate()
          });
        });

        const now = new Date();
        const available = examList.filter(exam =>
          now >= exam.startTime && now <= exam.endTime
        );
        setAvailableExams(available);
      } catch (error) {
        console.error("Error loading exams:", error);
      } finally {
        setLoading(false);
      }
    };

    loadExams();
  }, []);

  if (loading) {
    return <Loader size="lg" message="Loading exams..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Available Exams</h1>
            <p className="text-lg text-gray-600">Select an exam to take</p>
          </div>

          {availableExams.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No exams are currently available.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {availableExams.map((exam) => (
                <div
                  key={exam.id}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => navigate(`/exam/${exam.id}`)}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-indigo-50 rounded-lg">
                      <BookOpen className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2">{exam.title}</h3>
                      <p className="text-gray-600 mb-4">{exam.description}</p>
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <Clock className="h-4 w-4 mr-2" />
                        <span>{exam.durationMinutes} minutes</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500 mb-2">
                        <Calendar className="h-4 w-4 mr-2" />
                        <span>{exam.questions.length} questions</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Users className="h-4 w-4 mr-2" />
                        <span>Max {exam.maxAttempts} attempt{exam.maxAttempts > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <button
              onClick={() => navigate('/')}
              className="bg-gray-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-gray-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamList;