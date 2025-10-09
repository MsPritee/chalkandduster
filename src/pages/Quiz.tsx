import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Clock, CheckCircle, XCircle, User, Save } from 'lucide-react';
import quizData from '../data/quizData';
import topicDetails from '../data/topicDetails';
import { db } from "../firebase.ts";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import emailjs from '@emailjs/browser';
import { generateQuizQuestions } from '../services/ai';
import Loader from '../components/Loader';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
}

interface Quiz {
  topic: string;
  questions: Question[];
}

const Quiz: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Selection/search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [quizType, setQuizType] = useState<'overall' | 'unit-wise' | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [awaitingQuizType, setAwaitingQuizType] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string>('basic');
  const [questionCount, setQuestionCount] = useState<number>(10);

  // Name prompt
  const [awaitingName, setAwaitingName] = useState(false);
  const [userName, setUserName] = useState('');
  const [nameError, setNameError] = useState('');

  // Active quiz state
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [quizStarted, setQuizStarted] = useState(false);

  // Results state
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [savePromptVisible, setSavePromptVisible] = useState(false);
  const [saveDone, setSaveDone] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Email share state
  const [emailTo, setEmailTo] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Get topic from URL params
  const topicFromParams = searchParams.get('topic');

  // All available categories
  const categories = [
    "All",
    ...Array.from(new Set(Object.values(topicDetails).map((t) => t.category)))
  ];

  // All available topics
  const availableTopics = Object.keys(topicDetails).filter(key =>
    selectedCategory === "All" || topicDetails[key].category === selectedCategory
  );

  // Filter topics
  const filteredTopics = availableTopics.filter((topic) =>
    topic.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // If topic from params, auto-select it
  useEffect(() => {
    if (topicFromParams && !selectedTopic) {
      setSelectedTopic(topicFromParams);
      setAwaitingName(true);
    }
  }, [topicFromParams]);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (quizStarted && timeLeft > 0 && !quizSubmitted) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStarted, timeLeft, quizSubmitted]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Function to extract text content from contentBlocks
  const extractTextFromBlocks = (blocks: any[]): string => {
    return blocks.map(block => {
      switch (block.type) {
        case 'text':
        case 'header':
        case 'subheader':
          return block.content || '';
        case 'list':
          return block.items?.map((item: any) => {
            if (typeof item === 'string') return item;
            if (item.text) {
              let text = item.text;
              if (item.subitems) {
                text += ' ' + item.subitems.join(' ');
              }
              return text;
            }
            return '';
          }).join(' ') || '';
        case 'code':
          return block.code || '';
        case 'table':
          return block.rows?.map((row: string[]) => row.join(' ')).join(' ') || '';
        default:
          return '';
      }
    }).join(' ');
  };

  // Step 1: User selects topic → prepare questions, then ask for name
  const startQuiz = async (topic: string, unit: string | null = null) => {
    console.log('startQuiz called with topic:', topic, 'unit:', unit);
    console.log('Setting generatingQuestions to true');
    setGeneratingQuestions(true);

    try {
      let content = topic;
      const topicData = topicDetails[topic];
      if (unit) {
        // Fetch notes and importantQuestions for the selected unit
        const unitNotes = topicData?.sections?.notes?.subtopics?.find(s => s.title === unit);
        const unitQuestions = topicData?.sections?.importantQuestions?.subtopics?.find(s => s.title === unit);
        content = '';
        if (unitNotes && unitNotes.contentBlocks) {
          content += extractTextFromBlocks(unitNotes.contentBlocks);
        }
        if (unitQuestions && unitQuestions.contentBlocks) {
          content += ' ' + extractTextFromBlocks(unitQuestions.contentBlocks);
        }
        content = content.trim() || topic;
      } else {
        // Fetch all notes and importantQuestions for the topic
        let allContent = '';
        if (topicData?.sections?.notes?.subtopics) {
          const allNotes = topicData.sections.notes.subtopics.map(sub => {
            return `${sub.title}: ${extractTextFromBlocks(sub.contentBlocks || [])}`;
          }).join(' ');
          allContent += allNotes;
        }
        if (topicData?.sections?.importantQuestions?.subtopics) {
          const allQuestions = topicData.sections.importantQuestions.subtopics.map(sub => {
            return `${sub.title}: ${extractTextFromBlocks(sub.contentBlocks || [])}`;
          }).join(' ');
          allContent += ' ' + allQuestions;
        }
        content = allContent.trim() || topic;
      }
      // Try to generate questions using AI
      const generatedQuestions = await generateQuizQuestions(content, questionCount, selectedLevel);
      console.log('Generated questions:', generatedQuestions.length);
      console.log('Selected level:', selectedLevel);
      console.log('Question levels:', generatedQuestions.map(q => q.level));

      setCurrentQuestions(generatedQuestions);
      setSelectedAnswers(new Array(questionCount).fill(-1));
      setSelectedTopic(topic);
      setSelectedUnit(unit);
    } catch (error) {
      console.error('Failed to generate questions with AI:', error);
      // Fallback to static data
      const quiz = quizData.quizzes.find((q: Quiz) => q.topic === topic);
      console.log('Falling back to static quiz:', quiz);
      if (quiz) {
        const filteredQuestions = quiz.questions.filter((q: Question) => q.level === selectedLevel || !q.level);
        const shuffledQuestions = [...filteredQuestions].sort(() => Math.random() - 0.5);
        const selectedQuestions = shuffledQuestions.slice(0, questionCount);
        console.log('Selected questions:', selectedQuestions.length);
        console.log('First question sample:', selectedQuestions[0]);

        setCurrentQuestions(selectedQuestions);
        setSelectedAnswers(new Array(questionCount).fill(-1));
        setSelectedTopic(topic);
        setSelectedUnit(unit);
      }
    } finally {
      console.log('Setting generatingQuestions to false');
      setGeneratingQuestions(false);
    }
  };

  // Step 2: Confirm name and start quiz
  const handleConfirmName = async () => {
    if (!userName.trim()) {
      setNameError('Please enter your name');
      return;
    }
    if (!quizType) {
      setNameError('Please select a quiz type');
      return;
    }
    if (quizType === 'unit-wise' && !selectedUnit) {
      setNameError('Please select a unit');
      return;
    }
    setNameError('');
    console.log('handleConfirmName called, starting quiz');

    // Generate questions
    await startQuiz(selectedTopic!, quizType === 'unit-wise' ? selectedUnit : null);

    setAwaitingName(false);
    setQuizStarted(true);
    setTimeLeft(600);
  };

  // Answers
  const handleAnswerSelect = (answerIndex: number) => {
    if (!quizSubmitted) {
      const newAnswers = [...selectedAnswers];
      newAnswers[currentQuestionIndex] = answerIndex;
      setSelectedAnswers(newAnswers);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < currentQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Submit quiz → show results and ask to save
  const handleSubmitQuiz = () => {
    let correctAnswers = 0;
    selectedAnswers.forEach((answer, index) => {
      if (answer === currentQuestions[index]?.correctAnswerIndex) {
        correctAnswers++;
      }
    });
    setScore(correctAnswers);
    setQuizSubmitted(true);
    setSavePromptVisible(true);
  };

  // Save results to Firestore
  const saveResult = async () => {
    if (!selectedTopic) return;
    const total = currentQuestions.length;
    const percentage = Math.round((score / total) * 100);

    const record = {
      name: userName.trim() || "Anonymous",
      topic: selectedTopic,
      unit: selectedUnit,
      score,
      total,
      percentage,
      timeSpentSeconds: Math.max(0, 600 - timeLeft),
      createdAt: serverTimestamp(),
    };

    try {
      setSaving(true);
      setSaveError(null);
      await addDoc(collection(db, "quizResults"), record);
      setSaveDone(true);
      setSavePromptVisible(false);
    } catch (e) {
      setSaveError("Failed to save result. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const skipSave = () => {
    setSavePromptVisible(false);
  };

  // Build a detailed result payload for email
  const buildEmailPayload = () => {
    const total = currentQuestions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const timeSpentSeconds = Math.max(0, 600 - timeLeft);

    const questions = currentQuestions.map((q, idx) => {
      const selectedIndex = selectedAnswers[idx];
      return {
        number: idx + 1,
        question: q.questionText,
        selectedAnswer: selectedIndex >= 0 ? q.options[selectedIndex] : 'Not answered',
        correctAnswer: q.options[q.correctAnswerIndex],
        isCorrect: selectedIndex === q.correctAnswerIndex,
      };
    });

    return {
      name: userName || 'Anonymous',
      topic: selectedTopic || '',
      unit: selectedUnit || '',
      score,
      total,
      percentage,
      timeSpentSeconds,
      questions,
    };
  };

  const handleSendEmail = async () => {
    setEmailError(null);
    setEmailSent(false);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailTo)) {
      setEmailError('Please enter a valid email address');
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID as string;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string;

    console.log('EmailJS config:', { serviceId, templateId, publicKey: publicKey ? '***' : 'missing' });

    if (!serviceId || !templateId || !publicKey) {
      setEmailError('Email service is not configured. Please set EmailJS environment variables.');
      return;
    }

    const payload = buildEmailPayload();

    const templateParams: Record<string, any> = {
      to_email: emailTo,
      user_name: payload.name,
      topic: payload.topic,
      unit: payload.unit,
      score_line: `${payload.score}/${payload.total} (${payload.percentage}%)`,
      time_spent: `${payload.timeSpentSeconds}s`,
      // Provide both a readable text and JSON for flexibility in the template
      questions_text: payload.questions
        .map((q) => `Q${q.number}: ${q.question}\nSelected: ${q.selectedAnswer}\nCorrect: ${q.correctAnswer}\n`)
        .join('\n'),
      questions_json: JSON.stringify(payload.questions, null, 2),
    };

    try {
      setEmailSending(true);
      console.log('Sending email with params:', templateParams);
      await emailjs.send(serviceId, templateId, templateParams, publicKey);
      setEmailSent(true);
    } catch (e: any) {
      console.error('EmailJS error:', e);
      if (e.status === 412) {
        setEmailError('Email service configuration error. Please check EmailJS setup and domain permissions.');
      } else if (e.status === 400) {
        setEmailError('Invalid email parameters. Please check the email address.');
      } else {
        setEmailError(`Failed to send email: ${e.text || e.message || 'Unknown error'}`);
      }
    } finally {
      setEmailSending(false);
    }
  };

  const resetQuiz = () => {
    setSelectedTopic(null);
    setCurrentQuestions([]);
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setTimeLeft(600);
    setQuizStarted(false);
    setQuizSubmitted(false);
    setScore(0);
    setAwaitingName(false);
    setSavePromptVisible(false);
    setSaveDone(false);
    setSelectedLevel('basic');
    setQuestionCount(10);
    setSelectedCategory('All');
    setQuizType(null);
    setSelectedUnit(null);
    // keep userName for convenience; clear if you want fresh:
    // setUserName('');
  };


  // Topic selection
  if (!quizStarted && !awaitingName) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        {/* Global Loading Overlay */}
        {generatingQuestions && (
          <Loader
            size="lg"
            // variant="spinner"
            color="indigo"
            message="Generating your personalized quiz questions..."
            overlay={true}
          />
        )}

        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Quiz Center</h1>
              <p className="text-lg text-gray-600">Select a category and topic to start your personalized quiz</p>
            </div>

            <div className="flex flex-wrap gap-4 mb-8 justify-center">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-2 rounded-full ${
                    selectedCategory === cat
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative mb-8">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search for a topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTopics.map((topic) => {
                const topicData = topicDetails[topic];
                const Icon = topicData.icon;
                return (
                  <div
                    key={topic}
                    className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => {
                      setSelectedTopic(topic);
                      setAwaitingName(true);
                    }}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-indigo-50 rounded-lg">
                        <Icon className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold mb-2">{topicData.title}</h3>
                        <p className="text-gray-600 mb-4">{topicData.description}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mr-2" />
                          <span>10 minutes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredTopics.length === 0 && searchTerm && (
              <div className="text-center py-8">
                <p className="text-gray-500">No topics found matching "{searchTerm}"</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Name prompt screen
  if (!quizStarted && awaitingName && selectedTopic) {
    const topicData = topicDetails[selectedTopic];
    const units = topicData?.sections?.importantQuestions?.subtopics?.map(s => s.title) || [];

    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Enter Your Name</h1>
              <p className="text-gray-600 mb-6">
                You selected <span className="font-semibold">{selectedTopic}</span>{selectedUnit ? ` - ${selectedUnit}` : ''}. Please enter your name to begin.
              </p>

              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <div className="flex items-center border border-gray-300 rounded-lg px-3 py-2 mb-2">
                <User className="h-5 w-5 text-gray-400 mr-2" />
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your name"
                  className="w-full outline-none"
                />
              </div>
              {nameError && <p className="text-sm text-red-600 mb-3">{nameError}</p>}

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Quiz Type</label>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="quizType"
                      value="overall"
                      checked={quizType === 'overall'}
                      onChange={() => setQuizType('overall')}
                      className="mr-3"
                    />
                    <span className="text-gray-900">Overall Quiz (Entire Topic)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="quizType"
                      value="unit-wise"
                      checked={quizType === 'unit-wise'}
                      onChange={() => setQuizType('unit-wise')}
                      className="mr-3"
                    />
                    <span className="text-gray-900">Unit-wise Quiz</span>
                  </label>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Difficulty Level</label>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
                >
                  <option value="basic">Basic/Beginner</option>
                  <option value="moderate">Moderate</option>
                  <option value="semi-moderate">Semi-Moderate</option>
                  <option value="hard">Hard</option>
                </select>

                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Questions</label>
                <select
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
                >
                  <option value={5}>5 questions</option>
                  <option value={10}>10 questions</option>
                  <option value={15}>15 questions</option>
                  <option value={20}>20 questions</option>
                </select>

                {quizType === 'unit-wise' && units.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Select Topic/Unit</label>
                    <select
                      value={selectedUnit || ''}
                      onChange={(e) => setSelectedUnit(e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
                    >
                      <option value="">Choose a topic/unit</option>
                      {units.map((unit) => (
                        <option key={unit} value={unit}>{unit}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className="flex items-center text-sm text-gray-500 mb-6">
                <Clock className="h-4 w-4 mr-2" />
                <span>10-minute time limit • {questionCount} questions</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    setAwaitingName(false);
                    setSelectedTopic(null);
                    setCurrentQuestions([]);
                    setSelectedAnswers([]);
                    setQuizType(null);
                    setSelectedUnit(null);
                  }}
                  className="flex-1 bg-gray-100 text-gray-800 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                >
                  Change Topic
                </button>
                <button
                  onClick={handleConfirmName}
                  className="flex-1 bg-indigo-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Start Quiz
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Results screen
  if (quizSubmitted) {
    const timeSpentSeconds = Math.max(0, 600 - timeLeft);
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto">
            {/* Save prompt */}
            {savePromptVisible && !saveDone && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg p-4 mb-4 flex items-center justify-between">
                <div className="text-sm">
                  Do you want to save this result{userName ? ` for ${userName}` : ''}?
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={saveResult}
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-green-600 text-white py-1.5 px-3 rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={skipSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 bg-gray-600 text-white py-1.5 px-3 rounded-md text-sm font-medium hover:bg-gray-700 disabled:opacity-50"
                  >
                    Skip
                  </button>
                </div>
              </div>
            )}
            {saveDone && (
              <div className="bg-green-50 border border-green-200 text-green-800 rounded-lg p-3 mb-4 text-sm">
                Result saved successfully.
              </div>
            )}
            {saveError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
                {saveError}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Results</h1>
                {userName && <p className="text-gray-600 mb-1">Candidate: <span className="font-semibold">{userName}</span></p>}
                {selectedTopic && <p className="text-gray-600 mb-4">Topic: <span className="font-semibold">{selectedTopic}</span></p>}
                {selectedUnit && <p className="text-gray-600 mb-4">Unit: <span className="font-semibold">{selectedUnit}</span></p>}
                <p className="text-gray-600 mb-4">Time Taken: <span className="font-semibold">{timeSpentSeconds}</span></p>
                <div className="text-6xl font-bold text-indigo-600 mb-2">
                  {score}/{currentQuestions.length}
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {Math.round((score / currentQuestions.length) * 100)}%
                </div>
              </div>

              {/* Share via Email */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Share Results via Email</h3>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    placeholder="Recipient email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 outline-none"
                  />
                  <button
                    onClick={handleSendEmail}
                    disabled={emailSending}
                    className="bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {emailSending ? 'Sending...' : 'Send Results'}
                  </button>
                </div>
                {emailError && (
                  <p className="text-sm text-red-600 mt-2">{emailError}</p>
                )}
                {emailSent && (
                  <p className="text-sm text-green-600 mt-2">Results sent successfully.</p>
                )}
              </div>

              {/* Review Answers */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900">Question Review</h2>
                {currentQuestions.map((question, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start mb-4">
                      <span className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium mr-3">
                        Q{index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="text-lg font-medium text-gray-900 mb-3">
                          {question.questionText}
                        </p>
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className={`flex items-center p-3 rounded-lg border ${
                                optionIndex === question.correctAnswerIndex
                                  ? 'bg-green-50 border-green-200'
                                  : optionIndex === selectedAnswers[index] && optionIndex !== question.correctAnswerIndex
                                  ? 'bg-red-50 border-red-200'
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              {optionIndex === question.correctAnswerIndex ? (
                                <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                              ) : optionIndex === selectedAnswers[index] && optionIndex !== question.correctAnswerIndex ? (
                                <XCircle className="h-5 w-5 text-red-600 mr-3" />
                              ) : (
                                <div className="h-5 w-5 rounded-full border-2 border-gray-300 mr-3" />
                              )}
                              <span className={optionIndex === question.correctAnswerIndex ? 'text-green-800 font-medium' : ''}>
                                {option}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8">
                <button
                  onClick={resetQuiz}
                  className="flex-1 bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
                >
                  Take Another Quiz
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="flex-1 bg-gray-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-gray-700 transition-colors"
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

  // Active quiz - show when quiz is started and questions are loaded
  // console.log('Quiz state check:', { 
  //   quizStarted, 
  //   questionsLength: currentQuestions.length, 
  //   quizSubmitted, 
  //   selectedTopic,
  //   currentQuestionIndex 
  // });
  
  if (quizStarted && currentQuestions.length > 0 && !quizSubmitted) {
    const currentQuestion = currentQuestions[currentQuestionIndex];
    
    // console.log('Active quiz debug:', {
    //   currentQuestions,
    //   currentQuestionIndex,
    //   currentQuestion,
    //   questionText: currentQuestion?.questionText,
    //   options: currentQuestion?.options
    // });
    
    // Safety check to ensure currentQuestion exists
    if (!currentQuestion) {
      return (
        <div className="min-h-screen bg-gray-50 py-12">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto text-center">
              <Loader size="lg" className="mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading Question...</h1>
              <p className="text-gray-600">Please wait while we load your question.</p>
            </div>
          </div>
        </div>
      );
    }

    return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedTopic}{selectedUnit ? ` - ${selectedUnit}` : ''} Quiz</h1>
                <p className="text-gray-600">
                  Question {currentQuestionIndex + 1} of {currentQuestions.length}
                </p>
              </div>
              <div className="flex items-center mt-4 sm:mt-0">
                <Clock className="h-5 w-5 text-red-500 mr-2" />
                <span className={`text-lg font-bold ${timeLeft <= 60 ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatTime(timeLeft)}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIndex + 1) / currentQuestions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {currentQuestion.questionText}
            </h2>

            <div className="space-y-4">
              {currentQuestion.options && currentQuestion.options.map((option, index) => (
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
              {currentQuestionIndex === currentQuestions.length - 1 ? (
                <button
                  onClick={handleSubmitQuiz}
                  className="px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                >
                  Submit Quiz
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
              {currentQuestions && currentQuestions.map((_, index) => (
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
  }

  // Fallback - this shouldn't happen
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container-custom">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h1>
          <p className="text-gray-600 mb-4">Please try refreshing the page or selecting a topic again.</p>
          <button
            onClick={resetQuiz}
            className="bg-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Back to Quiz Center
          </button>
        </div>
      </div>
    </div>
  );
};

export default Quiz;


