import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, User, Save, AlertTriangle } from 'lucide-react';
import { db } from "../firebase.ts";
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import * as XLSX from 'xlsx';
import examData from '../data/examData';
import Loader from '../components/Loader';
import logger from '../utils/logger';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
  explanation?: string;
}

interface ExamData {
  id: string;
  title: string;
  durationMinutes: number;
  questions: Question[];
  startTime: Date;
  endTime: Date;
  questionsToAsk?: number;
  randomize_questions?: boolean;
  enable_negative_marking?: boolean;
  negative_marks_per_question?: number;
  show_correct_answers?: boolean;
  maxAttempts?: number;

  // Student assignment criteria
  assignedToAll?: boolean;
  assignedPrograms?: string[];
  assignedYears?: string[];
  assignedDivisions?: string[];
  assignedStudents?: string[];
}

const Exam: React.FC = () => {
  const navigate = useNavigate();
  const { examId } = useParams<{ examId: string }>();
  const [userName, setUserName] = useState('');
  const [examStarted, setExamStarted] = useState(false);
  const [loggedInStudent, setLoggedInStudent] = useState<any>(null);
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
  const [attemptNumber, setAttemptNumber] = useState(1);
  const [previousAttempts, setPreviousAttempts] = useState<any[]>([]);
  const [marksPerQuestion, setMarksPerQuestion] = useState<number[]>([]);
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [draftId, setDraftId] = useState<string | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Function to check if student is eligible for exam based on assignment criteria
  const checkExamEligibility = (studentData: any, exam: ExamData): boolean => {
    // If exam is assigned to all students (or not explicitly set to false), allow access
    if (exam.assignedToAll !== false) return true;

    // Check if student is specifically assigned
    if (exam.assignedStudents && exam.assignedStudents.length > 0) {
      const studentId = studentData.id || studentData.name?.toLowerCase().replace(/\s+/g, '');
      return exam.assignedStudents.includes(studentId);
    }

    // Check program criteria
    if (exam.assignedPrograms && exam.assignedPrograms.length > 0) {
      const studentProgram = (studentData.program || '').toLowerCase().trim();
      if (!exam.assignedPrograms.some(p => p.toLowerCase().trim() === studentProgram)) {
        return false;
      }
    }

    // Check year criteria
    if (exam.assignedYears && exam.assignedYears.length > 0) {
      const studentYear = (studentData.year || '').toLowerCase().trim();
      if (!exam.assignedYears.some(y => y.toLowerCase().trim() === studentYear)) {
        return false;
      }
    }

    // Check division criteria
    if (exam.assignedDivisions && exam.assignedDivisions.length > 0) {
      const studentDivision = (studentData.division || '').toLowerCase().trim();
      if (!exam.assignedDivisions.some(d => d.toLowerCase().trim() === studentDivision)) {
        return false;
      }
    }

    // If we reach here, all criteria matched
    return true;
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

    // Check if student is logged in
    const isAuthenticated = localStorage.getItem('studentAuthenticated') === 'true';
    const studentData = isAuthenticated ? JSON.parse(localStorage.getItem('studentUser') || '{}') : null;
    if (studentData && studentData.role === 'student') {
      setLoggedInStudent(studentData);
      setUserName(studentData.name);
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

        // Check if exam is assigned to specific students (will be validated when user enters name)
        logger.log("Exam assignment criteria:", {
          assignedToAll: exam.assignedToAll,
          assignedPrograms: exam.assignedPrograms,
          assignedYears: exam.assignedYears,
          assignedDivisions: exam.assignedDivisions
        });

        // Check previous attempts (optional - if fails, assume no attempts)
        try {
          const attemptsSnapshot = await getDocs(collection(db, "examAttempts"));
          const userAttempts = attemptsSnapshot.docs
            .filter(doc => {
              const data = doc.data();
              return data.examId === examId && data.studentId === userName.toLowerCase().replace(/\s+/g, '');
            })
            .map(doc => doc.data())
            .sort((a, b) => b.attemptNumber - a.attemptNumber);

          setPreviousAttempts(userAttempts);

          if (userAttempts.length > 0) {
            const maxAttempts = exam.maxAttempts || 1;
            if (userAttempts.length >= maxAttempts) {
              setExamTaken(true);
              setAttemptNumber(userAttempts.length + 1);
            } else {
              setAttemptNumber(userAttempts.length + 1);
            }
          }
        } catch (attemptsError) {
          logger.warn("Could not read previous attempts, assuming none:", attemptsError);
          // Assume no previous attempts if we can't read them
          setPreviousAttempts([]);
          setAttemptNumber(1);
        }

        // Generate random questions for this user when they enter their name
        setSelectedQuestions(exam.questions); // Initially set all questions, will be randomized when user starts
      } catch (error) {
        logger.error("Error loading exam:", error);
        navigate('/exam');
      } finally {
        setLoading(false);
      }
    };

    loadExam();
  }, [examId, navigate]);

  // Auto-start exam for logged-in students
  useEffect(() => {
    if (loggedInStudent && currentExam && !examStarted && !examTaken && examAvailable) {
      startExam();
    }
  }, [loggedInStudent, currentExam, examStarted, examTaken, examAvailable]);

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

  const startExam = async () => {
    if (!userName.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!currentExam) return;

    let studentData = loggedInStudent;

    // Check exam assignment eligibility
    if (!currentExam.assignedToAll) {
      if (!loggedInStudent) {
        try {
          // Look up student profile
          const studentQuery = query(
            collection(db, "users"),
            where("name", "==", userName.trim())
          );
          const studentSnapshot = await getDocs(studentQuery);

          if (studentSnapshot.empty) {
            alert('Student profile not found. Please make sure you are registered in the system.');
            return;
          }

          const studentDoc = studentSnapshot.docs[0];
          studentData = studentDoc.data();
        } catch (error) {
          logger.error('Error checking student eligibility:', error);
          alert('Unable to verify exam eligibility. Please try again.');
          return;
        }
      }

      // Check if student is eligible for this exam
      const isEligible = checkExamEligibility(studentData, currentExam);
      if (!isEligible) {
        alert('You are not eligible to take this exam. It is assigned to specific student groups.');
        return;
      }
    }

    // Check if max attempts reached
    const maxAttempts = currentExam.maxAttempts || 1;
    if (previousAttempts.length >= maxAttempts) {
      alert(`You have reached the maximum number of attempts (${maxAttempts}) for this exam.`);
      return;
    }

    // Generate questions for this user
    if (currentExam.questions) {
      let finalQuestions = currentExam.questions;

      // Randomize questions if enabled
      if (currentExam.randomize_questions) {
        const userSeed = `${userName.toLowerCase().replace(/\s+/g, '')}_${attemptNumber}`;
        const questionsToAsk = currentExam.questionsToAsk || currentExam.questions.length;
        finalQuestions = getRandomQuestions(currentExam.questions, questionsToAsk, userSeed);
      } else {
        // If not randomizing, take the first N questions
        const questionsToAsk = currentExam.questionsToAsk || currentExam.questions.length;
        finalQuestions = currentExam.questions.slice(0, questionsToAsk);
      }

      setSelectedQuestions(finalQuestions);
      setSelectedAnswers(new Array(finalQuestions.length).fill(-1));
      setMarksPerQuestion(new Array(finalQuestions.length).fill(0));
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

    // Calculate detailed scoring
    let totalMarks = 0;
    const questionMarks: number[] = [];
    let correctCount = 0;
    let incorrectCount = 0;

    selectedAnswers.forEach((answer, index) => {
      const question = selectedQuestions[index];
      if (answer === -1) {
        // Unanswered question
        questionMarks.push(0);
      } else if (answer === question.correctAnswerIndex) {
        // Correct answer
        questionMarks.push(1);
        totalMarks += 1;
        correctCount++;
      } else {
        // Incorrect answer
        if (currentExam.enable_negative_marking && currentExam.negative_marks_per_question) {
          questionMarks.push(-currentExam.negative_marks_per_question);
          totalMarks -= currentExam.negative_marks_per_question;
        } else {
          questionMarks.push(0);
        }
        incorrectCount++;
      }
    });

    // Ensure minimum score of 0
    totalMarks = Math.max(0, totalMarks);
    const percentage = Math.round((totalMarks / selectedQuestions.length) * 100);

    setScore(totalMarks);
    setMarksPerQuestion(questionMarks);
    setExamSubmitted(true);

    // Save detailed attempt to Firestore
    const attemptRecord = {
      examId: currentExam.id,
      studentId: loggedInStudent ? loggedInStudent.id : userName.toLowerCase().replace(/\s+/g, ''), // Use actual ID for logged-in students
      studentName: loggedInStudent ? loggedInStudent.name : userName.trim(),
      studentClass: loggedInStudent ? `${loggedInStudent.program} ${loggedInStudent.year} ${loggedInStudent.division}` : '',
      studentRollNo: loggedInStudent ? loggedInStudent.rollNumber : '',
      answers: selectedAnswers,
      score: totalMarks,
      percentage,
      attemptNumber,
      startedAt: new Date(Date.now() - ((currentExam.durationMinutes * 60) - timeLeft) * 1000),
      submittedAt: new Date(),
      timeSpentSeconds: (currentExam.durationMinutes * 60) - timeLeft,
      tabSwitched,
      questionsShown: selectedQuestions,
      marksPerQuestion: questionMarks,
      totalPossibleMarks: selectedQuestions.length,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      unansweredQuestions: selectedQuestions.length - correctCount - incorrectCount
    };

    try {
      setSaving(true);
      setSaveError(null);
      await addDoc(collection(db, "examAttempts"), attemptRecord);
    } catch (e) {
      // Silently fail - exam is still completed successfully
      // console.warn("Could not save exam result:", e);
    } finally {
      setSaving(false);
    }
  };

  const generateExcel = () => {
    if (!currentExam) return;

    // Main result data
    const resultData = [
      ['Exam Details'],
      ['Exam Title', currentExam.title],
      ['Student Name', userName],
      ['Attempt Number', attemptNumber],
      ['Score', score.toFixed(1)],
      ['Total Possible', selectedQuestions.length],
      ['Percentage', Math.round((score / selectedQuestions.length) * 100) + '%'],
      ['Time Spent (seconds)', (currentExam.durationMinutes * 60) - timeLeft],
      ['Tab Switched', tabSwitched ? 'Yes' : 'No'],
      ['Submitted At', new Date().toLocaleString()],
      [],
      ['Question Details'],
      ['Question #', 'Question Text', 'Your Answer', 'Correct Answer', 'Marks Awarded', 'Status']
    ];

    // Add question details
    selectedQuestions.forEach((question, index) => {
      const userAnswer = selectedAnswers[index];
      const correctAnswer = question.correctAnswerIndex;
      const marks = marksPerQuestion[index];

      let status = 'Unanswered';
      if (userAnswer !== -1) {
        status = userAnswer === correctAnswer ? 'Correct' : 'Incorrect';
      }

      const userAnswerText = userAnswer === -1 ? 'Not answered' : question.options[userAnswer];
      const correctAnswerText = question.options[correctAnswer];

      resultData.push([
        index + 1,
        question.questionText,
        userAnswerText,
        correctAnswerText,
        marks.toFixed(1),
        status
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(resultData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Exam Result');
    XLSX.writeFile(wb, `exam_result_attempt_${attemptNumber}.xlsx`);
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
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              {previousAttempts.length >= (currentExam?.maxAttempts || 1) ? 'Maximum Attempts Reached' : 'Exam Already Taken'}
            </h1>
            <p className="text-gray-600 mb-4">
              {previousAttempts.length >= (currentExam?.maxAttempts || 1)
                ? `You have reached the maximum number of attempts (${currentExam?.maxAttempts || 1}) for this exam.`
                : 'You have already completed this exam.'
              }
            </p>

            {previousAttempts.length > 0 && (
              <div className="bg-white rounded-lg p-4 mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Your Attempts:</h3>
                <div className="space-y-2">
                  {previousAttempts.slice(0, 3).map((attempt, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <span>Attempt #{attempt.attemptNumber}</span>
                      <span className="font-medium">{attempt.score.toFixed(1)}/{attempt.totalPossibleMarks} ({attempt.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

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
              <p className="text-gray-600 mb-6">
                Enter your name to start the exam. You have {currentExam.durationMinutes} minutes to complete it.
                {currentExam.maxAttempts && currentExam.maxAttempts > 1 && (
                  <span className="block mt-2 text-sm">
                    Maximum attempts allowed: {currentExam.maxAttempts}
                    {previousAttempts.length > 0 && ` • Previous attempts: ${previousAttempts.length}`}
                  </span>
                )}
              </p>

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
                <span>
                  {currentExam.durationMinutes}-minute time limit •
                  {currentExam.questionsToAsk || currentExam.questions.length} questions
                  {currentExam.randomize_questions && ' • Questions randomized'}
                  {currentExam.enable_negative_marking && ` • Negative marking: -${currentExam.negative_marks_per_question || 0} per wrong answer`}
                </span>
              </div>

              {previousAttempts.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <h3 className="font-medium text-blue-900 mb-2">Your Previous Attempts:</h3>
                  <div className="space-y-1">
                    {previousAttempts.slice(0, 3).map((attempt, index) => (
                      <div key={index} className="flex justify-between text-sm">
                        <span>Attempt #{attempt.attemptNumber}:</span>
                        <span className="font-medium">{attempt.score.toFixed(1)}/{attempt.totalPossibleMarks} ({attempt.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={startExam}
                className="w-full bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-indigo-700"
              >
                {previousAttempts.length > 0 ? `Start Attempt #${attemptNumber}` : 'Start Exam'}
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
          <div className="max-w-6xl mx-auto space-y-8">
            {/* Main Results */}
            <div className="bg-white rounded-lg shadow-lg p-8 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Exam Submitted</h1>
              <p className="text-gray-600 mb-4">Thank you for completing the exam, {userName}.</p>

              {!loggedInStudent && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-blue-600">{score.toFixed(1)}</div>
                    <div className="text-sm text-blue-700">Total Score</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round((score / selectedQuestions.length) * 100)}%
                    </div>
                    <div className="text-sm text-green-700">Percentage</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4">
                    <div className="text-2xl font-bold text-purple-600">Attempt #{attemptNumber}</div>
                    <div className="text-sm text-purple-700">Attempt Number</div>
                  </div>
                </div>
              )}

              {saveError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                  {saveError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {!loggedInStudent && (
                  <button
                    onClick={generateExcel}
                    className="bg-blue-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-blue-700"
                  >
                    Download Excel
                  </button>
                )}
                <button
                  onClick={() => navigate(loggedInStudent ? '/student-dashboard' : '/')}
                  className="bg-gray-600 text-white py-2 px-6 rounded-lg font-medium hover:bg-gray-700"
                >
                  {loggedInStudent ? 'Back to Dashboard' : 'Back to Home'}
                </button>
              </div>
            </div>

            {/* Previous Attempts */}
            {!loggedInStudent && previousAttempts.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Previous Attempts</h2>
                <div className="space-y-3">
                  {previousAttempts.map((attempt, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">Attempt #{attempt.attemptNumber}</span>
                          <span className="text-gray-500 ml-4">
                            {new Date(attempt.submittedAt.seconds * 1000).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{attempt.score.toFixed(1)}/{attempt.totalPossibleMarks}</div>
                          <div className="text-sm text-gray-600">{attempt.percentage}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Correct Answers (if enabled) */}
            {currentExam.show_correct_answers && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Review Your Answers</h2>
                <div className="space-y-6">
                  {selectedQuestions.map((question, index) => {
                    const userAnswer = selectedAnswers[index];
                    const correctAnswer = question.correctAnswerIndex;
                    const isCorrect = userAnswer === correctAnswer;
                    const marks = marksPerQuestion[index];

                    return (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-4">
                          <h3 className="font-medium text-gray-900 flex-1">
                            Question {index + 1}: {question.questionText}
                          </h3>
                          <div className="ml-4 text-right">
                            <div className={`font-bold ${marks > 0 ? 'text-green-600' : marks < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                              {marks > 0 ? '+' : ''}{marks.toFixed(1)} marks
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 mb-4">
                          {question.options.map((option, optionIndex) => {
                            let optionClass = 'border-gray-200';
                            if (optionIndex === correctAnswer) {
                              optionClass = 'border-green-500 bg-green-50';
                            } else if (optionIndex === userAnswer && userAnswer !== correctAnswer) {
                              optionClass = 'border-red-500 bg-red-50';
                            }

                            return (
                              <div key={optionIndex} className={`p-3 border-2 rounded-lg ${optionClass}`}>
                                <div className="flex items-center">
                                  <span className="font-medium mr-3">
                                    {String.fromCharCode(65 + optionIndex)}.
                                  </span>
                                  <span>{option}</span>
                                  {optionIndex === correctAnswer && (
                                    <span className="ml-auto text-green-600 font-bold">✓ Correct</span>
                                  )}
                                  {optionIndex === userAnswer && userAnswer !== correctAnswer && (
                                    <span className="ml-auto text-red-600 font-bold">✗ Your Answer</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {question.explanation && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <h4 className="font-medium text-blue-900 mb-1">Explanation:</h4>
                            <p className="text-blue-800">{question.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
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
                {loggedInStudent && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p><strong>Student:</strong> {loggedInStudent.name}</p>
                    <p><strong>Class:</strong> {loggedInStudent.program} {loggedInStudent.year} {loggedInStudent.division}</p>
                    <p><strong>Roll No:</strong> {loggedInStudent.rollNumber || loggedInStudent.id || 'N/A'}</p>
                  </div>
                )}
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