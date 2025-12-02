import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, User, Save, AlertTriangle } from 'lucide-react';
import { db } from "../firebase.ts";
import { addDoc, collection, getDocs } from "firebase/firestore";
import * as XLSX from 'xlsx';
import examData from '../data/examData';
import Loader from '../components/Loader';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
}

interface ExamData {
  id: string;
  title: string;
  durationMinutes: number;
  questions: Question[];
  startTime: Date;
  endTime: Date;
  questionsToAsk?: number;
}

const Exam: React.FC = () => {
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  const [userName, setUserName] = useState('');
  const [examStarted, setExamStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [tabSwitched, setTabSwitched] = useState(false);
  const [warningShown, setWarningShown] = useState(false);
  const [examAvailable, setExamAvailable] = useState(false);
  const [examTaken, setExamTaken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentExam, setCurrentExam] = useState<ExamData | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);

  // Function to shuffle array using Fisher-Yates algorithm
  const shuffleArray = (array: any[], seed?: string) => {
    const shuffled = [...array];
    let currentIndex = shuffled.length;

    // Simple seeded random number generator
    let seedValue = seed ? seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0) : Math.random();
    const random = () => {
      seedValue = (seedValue * 9301 + 49297) % 233280;
      return seedValue / 233280;
    };

    while (currentIndex !== 0) {
      const randomIndex = Math.floor(random() * currentIndex);
      currentIndex--;
      [shuffled[currentIndex], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[currentIndex]];
    }

    return shuffled;
  };

  // Function to get random subset of questions
  const getRandomQuestions = (allQuestions: Question[], count: number, userSeed: string) => {
    if (allQuestions.length <= count) {
      return shuffleArray(allQuestions, userSeed);
    }

    // Shuffle all questions first
    const shuffled = shuffleArray(allQuestions, userSeed);
    // Take first 'count' questions
    return shuffled.slice(0, count);
  };

  useEffect(() => {
    if (!examId) {
      navigate('/exam');
      return;
    }

    const loadExam = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "exams"));
        const examDoc = querySnapshot.docs.find((doc) => doc.id === examId);

        if (!examDoc) {
          navigate('/exam');
          return;
        }

        const data = examDoc.data();
        const exam: ExamData = {
          id: examDoc.id,
          ...data,
          startTime: data.startTime.toDate(),
          endTime: data.endTime.toDate()
        } as ExamData;

        setCurrentExam(exam);
        setTimeLeft(exam.durationMinutes * 60);

        // Check if exam is available and if user has already taken it
        const now = new Date();
        const isAvailable = now >= exam.startTime && now <= exam.endTime;
        setExamAvailable(isAvailable);

        // Generate random questions for this user when they enter their name
        setSelectedQuestions(exam.questions); // Initially set all questions, will be randomized when user starts

        const taken = localStorage.getItem(`examTaken_${examId}`) === 'true';
        setExamTaken(taken);
      } catch (error) {
        console.error("Error loading exam:", error);
        navigate('/exam');
      } finally {
        setLoading(false);
      }
    };

    loadExam();
  }, [examId, navigate]);

  useEffect(() => {
    if (examStarted && timeLeft > 0 && !examSubmitted) {
      const interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [examStarted, timeLeft, examSubmitted]);

  // Tab switching detection and prevent refresh
  useEffect(() => {
    if (!examStarted || examSubmitted) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitched(true);
        if (!warningShown) {
          setWarningShown(true);
          alert('Warning: You have switched tabs. The exam will be submitted automatically if you continue.');
        } else {
          handleSubmitExam();
        }
      }
    };

    const handleBlur = () => {
      setTabSwitched(true);
      if (!warningShown) {
        setWarningShown(true);
        alert('Warning: You have left the exam window. The exam will be submitted automatically if you continue.');
      } else {
        handleSubmitExam();
      }
    };

    const handleFocus = () => {
      setTabSwitched(false);
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'Are you sure you want to leave? Your exam will be submitted.';
      handleSubmitExam();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [examStarted, examSubmitted, warningShown]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startExam = () => {
    if (!userName.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!currentExam) return;

    // Generate random questions for this user
    if (currentExam.questions) {
      const userSeed = userName.toLowerCase().replace(/\s+/g, '');
      const questionsToAsk = currentExam.questionsToAsk || currentExam.questions.length;
      const randomQuestions = getRandomQuestions(currentExam.questions, questionsToAsk, userSeed);
      setSelectedQuestions(randomQuestions);
      setSelectedAnswers(new Array(randomQuestions.length).fill(-1));
    }

    setExamStarted(true);
    setTimeLeft(currentExam.durationMinutes * 60);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (selectedQuestions.length > 0 && currentQuestionIndex < selectedQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitExam = async () => {
    if (!currentExam) return;

    let correctAnswers = 0;
    selectedAnswers.forEach((answer, index) => {
      if (answer === selectedQuestions[index]?.correctAnswerIndex) {
        correctAnswers++;
      }
    });
    setScore(correctAnswers);
    setExamSubmitted(true);

    // Save to Firestore
    const record = {
      name: userName.trim(),
      examId: currentExam.id,
      topic: currentExam.title,
      score,
      total: selectedQuestions.length,
      percentage: Math.round((score / selectedQuestions.length) * 100),
      timeSpentSeconds: (currentExam.durationMinutes * 60) - timeLeft,
      answers: selectedAnswers,
      submittedAt: new Date(),
      tabSwitched
    };

    try {
      setSaving(true);
      setSaveError(null);
      await addDoc(collection(db, "examResults"), record);
      localStorage.setItem(`examTaken_${currentExam.id}`, 'true');
    } catch (e) {
      setSaveError("Failed to save result. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const generateExcel = () => {
    if (!currentExam) return;

    const data = [
      ['Name', 'Exam', 'Score', 'Total', 'Percentage', 'Time Spent (s)', 'Tab Switched'],
      [userName, currentExam.title, score, selectedQuestions.length, Math.round((score / selectedQuestions.length) * 100), (currentExam.durationMinutes * 60) - timeLeft, tabSwitched ? 'Yes' : 'No']
    ];

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Exam Result');
    XLSX.writeFile(wb, 'exam_result.xlsx');
  };

  if (loading) {
    return <Loader size="lg" message="Loading exam..." />;
  }

  if (!currentExam) {
    return <Loader size="lg" message="Loading exam..." />;
  }

  if (!examAvailable) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-xl mx-auto text-center">
            <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Exam Not Available</h1>
            <p className="text-gray-600">
              The exam is only available from {currentExam.startTime.toLocaleString()} to {currentExam.endTime.toLocaleString()}.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (examTaken) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-xl mx-auto text-center">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Exam Already Taken</h1>
            <p className="text-gray-600">You have already completed this exam.</p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!examStarted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentExam.title}</h1>
              <p className="text-gray-600 mb-6">Enter your name to start the exam. You have {currentExam.durationMinutes} minutes to complete it.</p>

              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 mb-4">
                <User className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your name"
                  className="w-full outline-none"
                />
              </div>

              <div className="flex items-center text-sm text-gray-500 mb-6">
                <Clock className="h-4 w-4 mr-2" />
                <span>{currentExam.durationMinutes}-minute time limit • {currentExam.questions.length} questions</span>
              </div>

              <button
                onClick={startExam}
                className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-indigo-700"
              >
                Start Exam
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (examSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Submitted</h1>
              <p className="text-gray-600 mb-4">Thank you for completing the exam, {userName}.</p>
              <div className="text-4xl font-bold text-indigo-600 mb-2">
                {score}/{selectedQuestions.length}
              </div>
              <div className="text-xl font-bold text-green-600 mb-6">
                {Math.round((score / selectedQuestions.length) * 100)}%
              </div>

              {saveError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                  {saveError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={generateExcel}
                  className="bg-blue-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-blue-700"
                >
                  Download Excel
                </button>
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
      </div>
    );
  }

  const currentQuestion = selectedQuestions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentExam.title}</h1>
                <p className="text-gray-600">
                  Question {currentQuestionIndex + 1} of {selectedQuestions.length}
                </p>
              </div>
              <div className="flex items-center mt-4 sm:mt-0">
                <Clock className="h-5 w-5 text-red-500 mr-2" />
                <span className={`text-lg font-bold ${timeLeft <= 300 ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / selectedQuestions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {currentQuestion.questionText}
            </h2>

            <div className="space-y-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedAnswers[currentQuestionIndex] === index
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <span className="font-medium text-gray-900">{option}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              onClick={prevQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Previous
            </button>

            <div className="flex gap-4">
              {currentQuestionIndex === selectedQuestions.length - 1 ? (
                <button
                  onClick={handleSubmitExam}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Submit Exam
                </button>
              ) : (
                <button
                  onClick={nextQuestion}
                  className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Next
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              {selectedQuestions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentQuestionIndex
                      ? 'bg-indigo-600'
                      : selectedAnswers[index] !== -1
                      ? 'bg-green-500'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Exam;