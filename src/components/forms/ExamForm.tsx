import React, { useState, useEffect } from 'react';
import { Plus, Save, X, Sparkles, Database, FileText, Loader2, Edit, Trash2, FileSpreadsheet, FileIcon, Download, HelpCircle, PenTool } from 'lucide-react';
import { db } from "../../firebase.ts";
import { collection, getDocs } from "firebase/firestore";
import { Course, Exam } from '../../types/entities';
import * as XLSX from 'xlsx';
import { generateQuizQuestions } from '../../services/ai';
import quizData from '../../data/quizData';
import { topicDetails } from '../../data/topicDetails';

interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
  explanation?: string;
}

interface ExamFormProps {
  exam: Exam | null;
  onSave: (exam: Exam) => void;
  onCancel: () => void;
  courses: Course[];
}

const ExamForm: React.FC<ExamFormProps> = ({ exam, onSave, onCancel, courses: propCourses }) => {
  const [formData, setFormData] = useState<Exam>(
    exam || {
      title: '',
      description: '',
      topic: '',
      courseId: '',
      questions: [],
      questionsToAsk: 10,
      durationMinutes: 60,
      startTime: new Date(),
      endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
      maxAttempts: 1,
      randomize_questions: false,
      enable_negative_marking: false,
      negative_marks_per_question: 0,
      show_correct_answers: false,
      createdByName: 'Admin', // Default value
      assignedToAll: false,
      assignedPrograms: [],
      assignedYears: [],
      assignedDivisions: [],
      assignedStudents: []
    }
  );

  const [courses, setCourses] = useState<Course[]>(propCourses || []);
  const [showQuestionMethod, setShowQuestionMethod] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showAIOptions, setShowAIOptions] = useState(false);
  const [isGeneratingState, setIsGeneratingState] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [importError, setImportError] = useState('');
  const [aiConfig, setAiConfig] = useState({
    topic: '',
    level: 'basic',
    count: 10
  });
  const [generationMode, setGenerationMode] = useState<'manual' | 'ai' | 'database'>('manual');
  const [aiPrompt, setAiPrompt] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [isGenerating, setIsGenerating] = useState(false);

  // Sample quiz data for database-based generation
  const sampleQuizData = [
    {
      topic: 'JavaScript Basics',
      questions: [
        {
          questionText: 'What is the correct way to declare a variable in JavaScript?',
          options: ['var myVariable;', 'variable myVariable;', 'v myVariable;', 'declare myVariable;'],
          correctAnswerIndex: 0,
          level: 'easy',
          explanation: 'The "var" keyword is used to declare variables in JavaScript.'
        },
        {
          questionText: 'Which method is used to add an element to the end of an array?',
          options: ['push()', 'pop()', 'shift()', 'unshift()'],
          correctAnswerIndex: 0,
          level: 'easy',
          explanation: 'The push() method adds one or more elements to the end of an array.'
        }
      ]
    },
    {
      topic: 'React Fundamentals',
      questions: [
        {
          questionText: 'What is a React component?',
          options: ['A function that returns JSX', 'A CSS class', 'A database table', 'An HTML element'],
          correctAnswerIndex: 0,
          level: 'easy',
          explanation: 'A React component is a JavaScript function that returns JSX elements.'
        },
        {
          questionText: 'Which hook is used for state management in functional components?',
          options: ['useEffect', 'useState', 'useContext', 'useReducer'],
          correctAnswerIndex: 1,
          level: 'medium',
          explanation: 'The useState hook is used to add state to functional components.'
        }
      ]
    }
  ];

  // Get available topics from quizData
  const availableTopics = quizData.quizzes.map(q => q.topic);
  const hasMatchingTopic = availableTopics.includes(formData.topic);
  const hasQuizData = quizData.quizzes.some(q => q.topic === formData.topic);

  const handleTopicChange = (topic: string) => {
    setFormData({ ...formData, topic });
    setShowQuestionMethod(availableTopics.includes(topic));
  };

  const generateDatabaseQuestions = () => {
    setIsGenerating(true);
    setGenerationError('');
    
    try {
      const quiz = quizData.quizzes.find(q => q.topic === selectedTopic);
      
      if (!quiz) {
        setGenerationError('No questions found for the selected topic.');
        setIsGenerating(false);
        return;
      }

      // Filter questions by difficulty if specified
      let availableQuestions = quiz.questions;
      if (difficulty !== 'medium') {
        availableQuestions = quiz.questions.filter(q => q.level === difficulty);
      }

      if (availableQuestions.length === 0) {
        setGenerationError('No questions found for the selected difficulty level.');
        setIsGenerating(false);
        return;
      }

      // Randomly select questions
      const shuffled = [...availableQuestions].sort(() => 0.5 - Math.random());
      const selectedQuestions = shuffled.slice(0, Math.min(questionCount, availableQuestions.length));

      setFormData({
        ...formData,
        questions: selectedQuestions,
        questionsToAsk: selectedQuestions.length,
        topic: selectedTopic
      });
    } catch (error) {
      setGenerationError('Failed to generate questions from database. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generatingQuestions = async () => {
    setIsGenerating(true);
    setGenerationError('');
    
    try {
      const generatedQuestions = await generateQuizQuestions(aiPrompt, questionCount, difficulty);
      setFormData({
        ...formData,
        questions: generatedQuestions,
        questionsToAsk: questionCount
      });
    } catch (error) {
      console.error('AI generation failed:', error);
      setGenerationError('AI generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    setCourses(propCourses);
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "courses"));
      const courseList: Course[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        courseList.push({
          ...data,
          id: doc.id,
          createdAt: data.createdAt?.toDate() || new Date()
        } as Course);
      });
      setCourses(courseList);
    } catch (error) {
      console.error("Error loading courses:", error);
    }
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
    setAiConfig({
      topic: formData.topic,
      level: 'basic',
      count: 10
    });
    setShowQuestionMethod(false);
    setShowAIOptions(true);
  };

  const confirmAIGeneration = async () => {
    setIsGeneratingState(true);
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
      setIsGeneratingState(false);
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
      ['Question', 'Option A', 'Option B', 'Option C', 'Option D', 'Correct Answer (A/B/C/D)', 'Level', 'Explanation'],
      ['What is capital of France?', 'London', 'Paris', 'Berlin', 'Madrid', 'B', 'basic', 'Paris is capital and most populous city of France.'],
      ['Which planet is known as Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 'basic', 'Mars appears red due to iron oxide (rust) on its surface.'],
      ['What is 2 + 2?', '3', '4', '5', '6', 'B', 'basic', 'Basic arithmetic: 2 + 2 = 4']
    ];

    switch (format) {
      case 'csv':
        content = sampleData.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        filename = 'sample_questions.csv';
        mimeType = 'text/csv';
        break;

      case 'excel':
        const ws = XLSX.utils.aoa_to_sheet(sampleData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sample Questions');
        XLSX.writeFile(wb, 'sample_questions.xlsx');
        return;

      case 'text':
        content = sampleData.map((row, index) =>
          index === 0 ? row.join('|') :
          `${row[0]}|${row[1]}|${row[2]}|${row[3]}|${row[4]}|${row[5]}|${row[6]}|${row[7] || ''}`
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

    for (let i = 1; i < lines.length; i++) {
      const cells = lines[i].split(',').map(cell => cell.replace(/^"|"$/g, '').trim());
      if (cells.length >= 6) {
        const correctAnswerMap: { [key: string]: number } = { 'A': 0, 'B': 1, 'C': 2, 'D': 3 };
        const correctIndex = correctAnswerMap[cells[5].toUpperCase()] || 0;

        questions.push({
          questionText: cells[0],
          options: [cells[1], cells[2], cells[3], cells[4]],
          correctAnswerIndex: correctIndex,
          level: (cells[6] as any) || 'basic',
          explanation: cells[7] || undefined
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
          level: (cells[6] as any) || 'basic',
          explanation: cells[7] || undefined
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
        throw new Error('No valid questions found in file');
      }

      setFormData({
        ...formData,
        questions: questions
      });
      setShowBulkImport(false);

    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import file');
    }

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    
    // Ensure createdByName is always set
    const examToSave = {
      ...formData,
      createdByName: formData.createdByName || 'Admin'
    };
    
    onSave(examToSave);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-6">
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
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
          <select
            value={formData.courseId}
            onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            required
          >
            <option value="">Select a course</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Questions to Ask</label>
            <input
              type="number"
              value={formData.questionsToAsk}
              onChange={(e) => setFormData({ ...formData, questionsToAsk: Number(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="1"
              max={formData.questions.length || 50}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Max Attempts</label>
            <input
              type="number"
              value={formData.maxAttempts}
              onChange={(e) => setFormData({ ...formData, maxAttempts: Number(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="1"
              required
            />
          </div>
        </div>

        {/* Question Generation Section */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Question Generation</h3>
          
          <div className="flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              onClick={() => setGenerationMode('manual')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                generationMode === 'manual'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Edit className="h-4 w-4 inline mr-2" />
              Manual
            </button>
            <button
              type="button"
              onClick={() => setGenerationMode('ai')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                generationMode === 'ai'
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Sparkles className="h-4 w-4 inline mr-2" />
              AI Generation
            </button>
            <button
              type="button"
              onClick={() => setGenerationMode('database')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                generationMode === 'database'
                  ? 'bg-green-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Database className="h-4 w-4 inline mr-2" />
              Database
            </button>
          </div>

          {/* AI Generation Controls */}
          {generationMode === 'ai' && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Topic/Prompt</label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                  placeholder="Describe the topic for AI question generation..."
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
                  <input
                    type="number"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    min="1"
                    max="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={() => generatingQuestions()}
                disabled={isGeneratingState || !aiPrompt.trim()}
                className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 disabled:bg-gray-300 flex items-center gap-2"
              >
                {isGeneratingState ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate AI Questions
                  </>
                )}
              </button>
            </div>
          )}

          {/* Database Generation Controls */}
          {generationMode === 'database' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Topic</label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Choose a topic...</option>
                  {availableTopics.map(topic => (
                    <option key={topic} value={topic}>{topic}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Questions</label>
                  <input
                    type="number"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    min="1"
                    max="50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                onClick={generateDatabaseQuestions}
                disabled={isGenerating || !selectedTopic}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:bg-gray-300 flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading from Database...
                  </>
                ) : (
                  <>
                    <Database className="h-4 w-4" />
                    Load Questions from Database
                  </>
                )}
              </button>
            </div>
          )}

          {generationError && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3">
              {generationError}
            </div>
          )}
        </div>

        {/* Questions Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Questions ({formData.questions.length})</h3>
            {generationMode === 'manual' && (
              <button
                type="button"
                onClick={addQuestion}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Question
              </button>
            )}
          </div>

          {formData.questions.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {generationMode === 'manual' 
                  ? 'No questions added yet. Click "Add Question" to get started.'
                  : 'Select a generation method above to add questions.'
                }
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.questions.map((question, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Question {index + 1}</h4>
                    {generationMode === 'manual' && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Question text"
                      value={question.questionText}
                      onChange={(e) => updateQuestion(index, 'questionText', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      required
                      disabled={generationMode !== 'manual'}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {question.options.map((option, optionIndex) => (
                        <input
                          key={optionIndex}
                          type="text"
                          placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...question.options];
                            newOptions[optionIndex] = e.target.value;
                            updateQuestion(index, 'options', newOptions);
                          }}
                          className="border border-gray-300 rounded-lg px-3 py-2"
                          required
                          disabled={generationMode !== 'manual'}
                        />
                      ))}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Correct Answer</label>
                      <select
                        value={question.correctAnswerIndex}
                        onChange={(e) => updateQuestion(index, 'correctAnswerIndex', parseInt(e.target.value))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        disabled={generationMode !== 'manual'}
                      >
                        {question.options.map((_, optionIndex) => (
                          <option key={optionIndex} value={optionIndex}>
                            Option {String.fromCharCode(65 + optionIndex)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Student Assignment Settings */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-green-900 mb-4">Student Assignment</h3>
          <p className="text-sm text-green-700 mb-4">
            Choose which students can take this exam. Leave empty to assign to all students.
          </p>

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="assignToAll"
                checked={formData.assignedToAll || false}
                onChange={(e) => setFormData({ ...formData, assignedToAll: e.target.checked })}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
              />
              <label htmlFor="assignToAll" className="ml-2 block text-sm text-green-900 font-medium">
                Assign to ALL students
              </label>
            </div>

            {!formData.assignedToAll && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                {/* Programs */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Programs</label>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {['B.Sc IT', 'B.Sc CS', 'B.Com', 'BMS', 'BA', 'B.Sc', 'M.Sc', 'M.Com', 'Other'].map(program => (
                      <label key={program} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.assignedPrograms?.includes(program) || false}
                          onChange={(e) => {
                            const current = formData.assignedPrograms || [];
                            const updated = e.target.checked
                              ? [...current, program]
                              : current.filter(p => p !== program);
                            setFormData({ ...formData, assignedPrograms: updated });
                          }}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm">{program}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Years */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Years</label>
                  <div className="space-y-2">
                    {['FY', 'SY', 'TY', 'Grade 1', 'Grade 2', 'Grade 3'].map(year => (
                      <label key={year} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.assignedYears?.includes(year) || false}
                          onChange={(e) => {
                            const current = formData.assignedYears || [];
                            const updated = e.target.checked
                              ? [...current, year]
                              : current.filter(y => y !== year);
                            setFormData({ ...formData, assignedYears: updated });
                          }}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm">{year}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Divisions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Divisions</label>
                  <div className="space-y-2">
                    {['A', 'B', 'C', 'D', 'E'].map(division => (
                      <label key={division} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.assignedDivisions?.includes(division) || false}
                          onChange={(e) => {
                            const current = formData.assignedDivisions || [];
                            const updated = e.target.checked
                              ? [...current, division]
                              : current.filter(d => d !== division);
                            setFormData({ ...formData, assignedDivisions: updated });
                          }}
                          className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        />
                        <span className="ml-2 text-sm">{division}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>Assignment Summary:</strong>{' '}
                {formData.assignedToAll
                  ? 'All students can take this exam'
                  : `Assigned to students in: ${
                      [
                        formData.assignedPrograms?.length ? `${formData.assignedPrograms.join(', ')} programs` : '',
                        formData.assignedYears?.length ? `${formData.assignedYears.join(', ')} years` : '',
                        formData.assignedDivisions?.length ? `${formData.assignedDivisions.join(', ')} divisions` : ''
                      ].filter(Boolean).join(', ') || 'No specific criteria selected'
                    }`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Advanced Quiz Settings */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Advanced Quiz Settings</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="randomize_questions"
                  checked={formData.randomize_questions || false}
                  onChange={(e) => setFormData({ ...formData, randomize_questions: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="randomize_questions" className="ml-2 block text-sm text-gray-900">
                  Randomize Question Order
                </label>
              </div>
              <p className="text-sm text-gray-500 ml-6">
                Shuffle question order differently for each student
              </p>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="show_correct_answers"
                  checked={formData.show_correct_answers || false}
                  onChange={(e) => setFormData({ ...formData, show_correct_answers: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="show_correct_answers" className="ml-2 block text-sm text-gray-900">
                  Show Correct Answers After Submission
                </label>
              </div>
              <p className="text-sm text-gray-500 ml-6">
                Display correct answers and explanations after student completes the quiz
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="enable_negative_marking"
                  checked={formData.enable_negative_marking || false}
                  onChange={(e) => setFormData({ ...formData, enable_negative_marking: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="enable_negative_marking" className="ml-2 block text-sm text-gray-900">
                  Enable Negative Marking
                </label>
              </div>
              <p className="text-sm text-gray-500 ml-6">
                Deduct marks for incorrect answers
              </p>

              {formData.enable_negative_marking && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Negative Marks per Question
                  </label>
                  <input
                    type="number"
                    value={formData.negative_marks_per_question || 0}
                    onChange={(e) => setFormData({ ...formData, negative_marks_per_question: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    min="0"
                    max="1"
                    step="0.25"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Marks to deduct for each wrong answer
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-4 pt-6 border-t">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {exam ? 'Update Exam' : 'Create Exam'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ExamForm;
