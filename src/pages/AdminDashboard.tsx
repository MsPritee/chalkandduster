import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Save, X, Calendar, Clock, BookOpen, Sparkles, Database, PenTool, FileText, FileSpreadsheet, FileIcon } from 'lucide-react';
import { db } from "../firebase.ts";
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where } from "firebase/firestore";
import { generateQuizQuestions, GeneratedQuestion } from '../services/ai';
import quizData from '../data/quizData';
import topicDetails from '../data/topicDetails';
import * as XLSX from 'xlsx';
import Loader from '../components/Loader';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
}

interface Exam {
  id?: string;
  title: string;
  description: string;
  topic: string;
  questions: Question[];
  questionsToAsk: number;
  durationMinutes: number;
  startTime: Date;
  endTime: Date;
  maxAttempts: number;
  createdBy?: string;
  createdByName?: string;
  lastModified?: Date;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    // Check admin authentication
    const isAuthenticated = localStorage.getItem('adminAuthenticated') === 'true';
    if (!isAuthenticated) {
      navigate('/admin/login');
      return;
    }

    loadExams();
  }, [navigate]);

  const loadExams = async () => {
    try {
      const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
      const adminId = adminUser.id;

      if (!adminId) {
        console.error("No admin user found");
        setLoading(false);
        return;
      }

      // Query exams created by this admin
      const q = query(
        collection(db, "exams"),
        where("createdBy", "==", adminId)
      );

      const querySnapshot = await getDocs(q);
      const examList: Exam[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        examList.push({
          id: doc.id,
          ...data,
          startTime: data.startTime.toDate(),
          endTime: data.endTime.toDate()
        } as Exam);
      });
      setExams(examList);
    } catch (error) {
      console.error("Error loading exams:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveExam = async (exam: Exam) => {
    try {
      const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
      const adminId = adminUser.id;

      if (!adminId) {
        alert("Admin authentication required");
        return;
      }

      const examData = {
        ...exam,
        startTime: exam.startTime,
        endTime: exam.endTime,
        createdBy: adminId,
        createdByName: adminUser.fullName,
        lastModified: new Date()
      };

      if (exam.id) {
        // Update existing
        await updateDoc(doc(db, "exams", exam.id), examData);
      } else {
        // Create new
        await addDoc(collection(db, "exams"), examData);
      }

      loadExams();
      setEditingExam(null);
      setShowCreateForm(false);
    } catch (error) {
      console.error("Error saving exam:", error);
      alert("Error saving exam. Please try again.");
    }
  };

  const deleteExam = async (examId: string) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await deleteDoc(doc(db, "exams", examId));
        loadExams();
      } catch (error) {
        console.error("Error deleting exam:", error);
        alert("Error deleting exam. Please try again.");
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('adminAuthenticated');
    navigate('/admin/login');
  };

  if (loading) {
    return <Loader size="lg" message="Loading exams..." />;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-2">Manage exam configurations</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Create Exam
              </button>
              <button
                onClick={logout}
                className="bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700"
              >
                Logout
              </button>
            </div>
          </div>

          {(showCreateForm || editingExam) && (
            <ExamForm
              exam={editingExam}
              onSave={saveExam}
              onCancel={() => {
                setEditingExam(null);
                setShowCreateForm(false);
              }}
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((exam) => (
              <div key={exam.id} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{exam.title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{exam.description}</p>
                    <p className="text-xs text-gray-500 mb-3">Created by: {exam.createdByName || 'Unknown'}</p>
                    <div className="space-y-2 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4" />
                        <span>{exam.questions.length} questions</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span>{exam.durationMinutes} minutes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{exam.startTime.toLocaleDateString()} - {exam.endTime.toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingExam(exam)}
                    className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center gap-2"
                  >
                    <Edit className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => exam.id && deleteExam(exam.id)}
                    className="flex-1 bg-red-600 text-white px-3 py-2 rounded-lg font-medium hover:bg-red-700 flex items-center justify-center gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {exams.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No exams created yet</h3>
              <p className="text-gray-500 mb-6">Create your first exam to get started</p>
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700"
              >
                Create First Exam
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface ExamFormProps {
  exam: Exam | null;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
}

const ExamForm: React.FC<ExamFormProps> = ({ exam, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Exam>(
    exam || {
      title: '',
      description: '',
      topic: '',
      questions: [],
      questionsToAsk: 10,
      durationMinutes: 60,
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      maxAttempts: 1
    }
  );

  const [showQuestionMethod, setShowQuestionMethod] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showAIOptions, setShowAIOptions] = useState(false);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [importError, setImportError] = useState('');
  const [aiConfig, setAiConfig] = useState({
    topic: '',
    level: 'basic',
    count: 10
  });

  // Get available topics from topicDetails
  const availableTopics = Object.keys(topicDetails);
  const hasMatchingTopic = availableTopics.includes(formData.topic);
  const hasQuizData = quizData.quizzes.some(q => q.topic === formData.topic);

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [...formData.questions, {
        questionText: '',
        options: ['', '', '', ''],
        correctAnswerIndex: 0,
        level: 'basic'
      }]
    });
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updatedQuestions = [...formData.questions];
    if (field === 'options') {
      updatedQuestions[index][field] = value;
    } else {
      (updatedQuestions[index] as any)[field] = value;
    }
    setFormData({ ...formData, questions: updatedQuestions });
  };

  const removeQuestion = (index: number) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index)
    });
  };

  const handleTopicChange = (topic: string) => {
    setFormData({ ...formData, topic });
    setShowQuestionMethod(availableTopics.includes(topic));
  };

  const generateQuestionsFromSample = () => {
    const quiz = quizData.quizzes.find(q => q.topic === formData.topic);
    if (quiz) {
      const selectedQuestions = quiz.questions.slice(0, 10); // Take first 10 questions
      setFormData({
        ...formData,
        questions: selectedQuestions.map(q => ({
          questionText: q.questionText,
          options: q.options,
          correctAnswerIndex: q.correctAnswerIndex,
          level: q.level || 'basic'
        }))
      });
    }
    setShowQuestionMethod(false);
  };

  const generateQuestionsWithAI = () => {
    // Initialize AI config with current topic
    setAiConfig({
      topic: formData.topic,
      level: 'basic',
      count: 10
    });
    setShowQuestionMethod(false);
    setShowAIOptions(true);
  };

  const confirmAIGeneration = async () => {
    setGeneratingQuestions(true);
    setGenerationError('');
    setShowAIOptions(false);

    try {
      const generatedQuestions = await generateQuizQuestions(aiConfig.topic, aiConfig.count, aiConfig.level);
      setFormData({
        ...formData,
        questions: generatedQuestions
      });
    } catch (error) {
      console.error('AI generation failed:', error);
      setGenerationError('AI generation failed. Using sample questions instead.');
      // Fallback to sample questions
      generateQuestionsFromSample();
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const createQuestionsManually = () => {
    setShowQuestionMethod(false);
    setShowBulkImport(true);
  };

  const downloadSampleFormat = (format: 'csv' | 'excel' | 'text') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    const sampleData = [
      ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer (A/B/C/D)', 'Level'],
      ['What is the capital of France?', 'London', 'Paris', 'Berlin', 'Madrid', 'B', 'basic'],
      ['Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 'basic'],
      ['What is 2 + 2?', '3', '4', '5', '6', 'B', 'basic']
    ];

    switch (format) {
      case 'csv':
        content = sampleData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        filename = 'sample_questions.csv';
        mimeType = 'text/csv';
        break;

      case 'excel':
        // Create Excel file
        const ws = XLSX.utils.aoa_to_sheet(sampleData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sample Questions');
        XLSX.writeFile(wb, 'sample_questions.xlsx');
        return; // XLSX.writeFile handles download

      case 'text':
        content = sampleData.map((row, index) =>
          index === 0 ? row.join('|') :
          `${row[0]}|${row[1]}|${row[2]}|${row[3]}|${row[4]}|${row[5]}|${row[6]}`
        ).join('\n');
        filename = 'sample_questions.txt';
        mimeType = 'text/plain';
        break;
    }

    if (content) {
      const blob = new Blob([content], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    }
  };

  const parseCSV = (text: string): Question[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const questions: Question[] = [];

    for (let i = 1; i < lines.length; i++) { // Skip header
      const cells = lines[i].split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      if (cells.length >= 6) {
        const correctAnswerMap: { [key: string]: number } = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const correctIndex = correctAnswerMap[cells[5].toUpperCase()] || 0;

        questions.push({
          questionText: cells[0],
          options: [cells[1], cells[2], cells[3], cells[4]],
          correctAnswerIndex: correctIndex,
          level: (cells[6] as any) || 'basic'
        });
      }
    }
    return questions;
  };

  const parseText = (text: string): Question[] => {
    const lines = text.split('\n').filter(line => line.trim());
    const questions: Question[] = [];

    for (const line of lines) {
      const cells = line.split('|').map(cell => cell.trim());
      if (cells.length >= 6) {
        const correctAnswerMap: { [key: string]: number } = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const correctIndex = correctAnswerMap[cells[5].toUpperCase()] || 0;

        questions.push({
          questionText: cells[0],
          options: [cells[1], cells[2], cells[3], cells[4]],
          correctAnswerIndex: correctIndex,
          level: (cells[6] as any) || 'basic'
        });
      }
    }
    return questions;
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>, format: 'csv' | 'excel' | 'text') => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError('');

    try {
      let questions: Question[] = [];

      if (format === 'excel') {
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const csvData = XLSX.utils.sheet_to_csv(worksheet);
        questions = parseCSV(csvData);
      } else {
        const text = await file.text();
        if (format === 'csv') {
          questions = parseCSV(text);
        } else if (format === 'text') {
          questions = parseText(text);
        }
      }

      if (questions.length === 0) {
        throw new Error('No valid questions found in the file');
      }

      setFormData({
        ...formData,
        questions: questions
      });
      setShowBulkImport(false);

    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import file');
    }

    // Reset file input
    event.target.value = '';
  };

  const startManualCreation = () => {
    setFormData({
      ...formData,
      questions: [{
        questionText: '',
        options: ['', '', '', ''],
        correctAnswerIndex: 0,
        level: 'basic'
      }]
    });
    setShowBulkImport(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    onSave(formData);
  };

  // Allow manual topic entry if not in suggestions
  const handleTopicInputChange = (value: string) => {
    setFormData({ ...formData, topic: value });
    setShowQuestionMethod(availableTopics.includes(value));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {exam ? 'Edit Exam' : 'Create New Exam'}
        </h2>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
            <div className="space-y-2">
              <select
                value={formData.topic}
                onChange={(e) => handleTopicChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Select from existing topics...</option>
                {availableTopics.map(topic => (
                  <option key={topic} value={topic}>
                    {topicDetails[topic].title} ({topicDetails[topic].category})
                  </option>
                ))}
              </select>

              <div className="text-center text-gray-500 text-sm">or</div>

              <input
                type="text"
                value={formData.topic}
                onChange={(e) => handleTopicInputChange(e.target.value)}
                placeholder="Enter custom topic..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
                required
              />
            </div>

            {hasMatchingTopic && (
              <p className="text-sm text-green-600 mt-1">
                ✓ Topic found in database - you can generate questions automatically
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
            <input
              type="number"
              value={formData.durationMinutes}
              onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Questions to Ask (per student)</label>
            <input
              type="number"
              value={formData.questionsToAsk}
              onChange={(e) => setFormData({ ...formData, questionsToAsk: Number(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="1"
              max={formData.questions.length || 50}
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Number of questions each student will receive (randomly selected from question pool)
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
            <input
              type="datetime-local"
              value={formData.startTime.toISOString().slice(0, 16)}
              onChange={(e) => setFormData({ ...formData, startTime: new Date(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
            <input
              type="datetime-local"
              value={formData.endTime.toISOString().slice(0, 16)}
              onChange={(e) => setFormData({ ...formData, endTime: new Date(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              required
            />
          </div>
        </div>

        {/* Question Generation Method Selection */}
        {showQuestionMethod && formData.questions.length === 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Choose Question Generation Method</h3>
            <p className="text-gray-600 mb-4">
              Topic "{formData.topic}" found in database. How would you like to generate questions?
            </p>

            {generationError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {generationError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hasQuizData && (
                <button
                  type="button"
                  onClick={generateQuestionsFromSample}
                  className="bg-green-600 text-white p-4 rounded-lg font-medium hover:bg-green-700 flex flex-col items-center gap-2"
                >
                  <Database className="h-8 w-8" />
                  <span>Use Sample Data</span>
                  <span className="text-sm opacity-90">From existing quiz questions</span>
                </button>
              )}

              <button
                type="button"
                onClick={generateQuestionsWithAI}
                className="bg-purple-600 text-white p-4 rounded-lg font-medium hover:bg-purple-700 flex flex-col items-center gap-2"
              >
                <Sparkles className="h-8 w-8" />
                <span>AI Generation</span>
                <span className="text-sm opacity-90">Configure & Generate with Gemini AI</span>
              </button>

              <button
                type="button"
                onClick={createQuestionsManually}
                className="bg-gray-600 text-white p-4 rounded-lg font-medium hover:bg-gray-700 flex flex-col items-center gap-2"
              >
                <PenTool className="h-8 w-8" />
                <span>Create Manually</span>
                <span className="text-sm opacity-90">Build questions yourself</span>
              </button>
            </div>
          </div>
        )}

        {/* AI Generation Options */}
        {showAIOptions && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-medium text-gray-900 mb-4">AI Question Generation Settings</h3>

              <div className="space-y-4">
                {/* Topic Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
                  <select
                    value={aiConfig.topic}
                    onChange={(e) => setAiConfig({ ...aiConfig, topic: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    required
                  >
                    <option value="">Select a topic...</option>
                    {availableTopics.map(topic => (
                      <option key={topic} value={topic}>
                        {topicDetails[topic].title} ({topicDetails[topic].category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty Level</label>
                  <select
                    value={aiConfig.level}
                    onChange={(e) => setAiConfig({ ...aiConfig, level: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="basic">Basic/Beginner</option>
                    <option value="moderate">Moderate</option>
                    <option value="semi-moderate">Semi-Moderate</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                {/* Number of Questions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
                  <select
                    value={aiConfig.count}
                    onChange={(e) => setAiConfig({ ...aiConfig, count: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value={5}>5 questions</option>
                    <option value={10}>10 questions</option>
                    <option value={15}>15 questions</option>
                    <option value={20}>20 questions</option>
                    <option value={25}>25 questions</option>
                    <option value={30}>30 questions</option>
                  </select>
                </div>
              </div>

              {generationError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mt-4">
                  {generationError}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAIOptions(false)}
                  className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAIGeneration}
                  disabled={generatingQuestions || !aiConfig.topic}
                  className="flex-1 bg-purple-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50"
                >
                  {generatingQuestions ? 'Generating...' : 'Generate Questions'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Import Options */}
        {showBulkImport && formData.questions.length === 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Bulk Import Questions</h3>
            <p className="text-gray-600 mb-4">
              Import multiple questions at once using your preferred format. Download sample files to see the required format.
            </p>

            {importError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4">
                {importError}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {/* CSV Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <h4 className="font-medium text-gray-900">CSV Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('csv')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">Comma-separated values format</p>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => handleFileImport(e, 'csv')}
                  className="w-full text-sm"
                />
              </div>

              {/* Excel Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                    <h4 className="font-medium text-gray-900">Excel Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('excel')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">.xlsx or .xls spreadsheet format</p>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={(e) => handleFileImport(e, 'excel')}
                  className="w-full text-sm"
                />
              </div>

              {/* Text Import */}
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileIcon className="h-5 w-5 text-gray-600" />
                    <h4 className="font-medium text-gray-900">Text Format</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSampleFormat('text')}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    Download Sample
                  </button>
                </div>
                <p className="text-sm text-gray-600 mb-3">Pipe-separated text format</p>
                <input
                  type="file"
                  accept=".txt"
                  onChange={(e) => handleFileImport(e, 'text')}
                  className="w-full text-sm"
                />
              </div>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={startManualCreation}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-700"
              >
                Or Create Questions Manually
              </button>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Questions ({formData.questions.length})</h3>
            <button
              type="button"
              onClick={addQuestion}
              className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Question
            </button>
          </div>

          <div className="space-y-4">
            {formData.questions.map((question, qIndex) => (
              <div key={qIndex} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">Question {qIndex + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
                    <input
                      type="text"
                      value={question.questionText}
                      onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
                    {question.options.map((option, oIndex) => (
                      <div key={oIndex} className="flex items-center gap-2 mb-2">
                        <input
                          type="radio"
                          name={`correct-${qIndex}`}
                          checked={question.correctAnswerIndex === oIndex}
                          onChange={() => updateQuestion(qIndex, 'correctAnswerIndex', oIndex)}
                          className="text-indigo-600"
                        />
                        <input
                          type="text"
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...question.options];
                            newOptions[oIndex] = e.target.value;
                            updateQuestion(qIndex, 'options', newOptions);
                          }}
                          placeholder={`Option ${oIndex + 1}`}
                          className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {exam ? 'Update Exam' : 'Create Exam'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminDashboard;