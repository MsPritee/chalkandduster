interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  level?: string;
}

interface Exam {
  id: string;
  title: string;
  description: string;
  topic: string;
  questions: Question[];
  durationMinutes: number; // exam duration
  startTime: Date; // exam start time
  endTime: Date; // exam end time
  maxAttempts: number; // usually 1
}

const examData: Exam[] = [
  {
    id: 'python-basics',
    title: 'Python Basics Exam',
    description: 'Test your knowledge of Python fundamentals',
    topic: 'Python',
    durationMinutes: 60,
    startTime: new Date('2025-10-10T10:00:00'), // Example: tomorrow 10 AM
    endTime: new Date('2025-10-10T23:59:00'),
    maxAttempts: 1,
    questions: [
      {
        questionText: "What is the output of 'print(type(5))'?",
        options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'list'>"],
        correctAnswerIndex: 0,
        level: "basic"
      },
      {
        questionText: "Which of the following is an immutable data type in Python?",
        options: ["list", "dict", "tuple", "set"],
        correctAnswerIndex: 2,
        level: "basic"
      },
      {
        questionText: "What does 'pip' stand for?",
        options: ["Python Installation Package", "Preferred Installer Program", "Package Index for Python", "Program Installs Packages"],
        correctAnswerIndex: 1,
        level: "basic"
      },
      {
        questionText: "Which keyword is used to define a function in Python?",
        options: ["function", "def", "func", "define"],
        correctAnswerIndex: 1
      },
      {
        questionText: "What is the correct way to comment out multiple lines in Python?",
        options: ["// Comment", "/* Comment */", "# Comment", "''' Comment '''"],
        correctAnswerIndex: 3
      }
    ]
  },
  // Add more exams here as needed
];

export default examData;