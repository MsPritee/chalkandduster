import React from 'react';
import UniversalCard, { 
  MemberCardData, 
  MissionCardData, 
  VideoCardData, 
  AssignmentCardData, 
  NotesCardData, 
  QuizCardData 
} from './UniversalCard';
import { Target, FileText } from 'lucide-react';

// Example usage of the UniversalCard component
const UniversalCardExamples: React.FC = () => {
  // Member card example
  const memberData: MemberCardData = {
    type: 'member',
    image: '/api/placeholder/400/300',
    name: 'John Doe',
    role: 'Senior Developer',
    description: 'Passionate about creating elegant solutions to complex problems and mentoring junior developers.',
    socialLinks: {
      linkedin: 'https://linkedin.com/in/johndoe',
      email: 'john.doe@example.com'
    }
  };

  // Mission card example
  const missionData: MissionCardData = {
    type: 'mission',
    icon: <Target className="w-8 h-8" />,
    title: 'Our Mission',
    description: 'To empower educators and students with innovative technology that enhances learning experiences.'
  };

  // Video card example
  const videoData: VideoCardData = {
    type: 'video',
    title: 'Introduction to React',
    description: 'Learn the fundamentals of React including components, props, and state management.',
    videoId: 'dQw4w9WgXcQ'
  };

  // Assignment card example
  const assignmentData: AssignmentCardData = {
    type: 'assignment',
    title: 'Build a Todo App',
    description: 'Create a fully functional todo application using React and TypeScript.',
    dueDate: new Date('2024-12-31'),
    submission: {
      content: 'I have completed the todo app with all required features...',
      submittedAt: new Date('2024-12-25'),
      grade: 95,
      feedback: 'Excellent work! Great attention to detail and clean code.'
    },
    onSubmit: (id, content) => {
      console.log('Submitting assignment:', id, content);
    }
  };

  // Notes card example
  const notesData: NotesCardData = {
    type: 'notes',
    title: 'React Hooks Best Practices',
    description: 'Always use hooks at the top level of your React function. Never call hooks inside loops, conditions, or nested functions.',
    icon: <FileText className="h-6 w-6 text-primary" />,
    onStartLearning: () => console.log('Start learning React Hooks')
  };

  // Quiz card example
  const quizData: QuizCardData = {
    type: 'quiz',
    title: 'React Fundamentals Quiz',
    description: 'Test your knowledge of React basics including components, props, and state.',
    questionCount: 10,
    timeLimit: 15,
    difficulty: 'medium',
    onStart: () => console.log('Starting quiz')
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-text mb-8">Universal Card Component Examples</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Member Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Member Card</h2>
            <UniversalCard data={memberData} variant="gradient" hover={true} />
          </div>

          {/* Mission Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Mission Card</h2>
            <UniversalCard data={missionData} variant="elevated" hover={true} />
          </div>

          {/* Video Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Video Card</h2>
            <UniversalCard data={videoData} variant="default" hover={true} />
          </div>

          {/* Assignment Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Assignment Card</h2>
            <UniversalCard data={assignmentData} variant="outlined" />
          </div>

          {/* Notes Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Notes Card</h2>
            <UniversalCard data={notesData} variant="default" hover={true} />
          </div>

          {/* Quiz Card */}
          <div>
            <h2 className="text-xl font-semibold text-text mb-4">Quiz Card</h2>
            <UniversalCard data={quizData} variant="elevated" hover={true} />
          </div>
        </div>

        {/* Usage Examples Section */}
        <div className="mt-16 space-y-8">
          <h2 className="text-2xl font-bold text-text">Usage Examples</h2>
          
          <div className="bg-surface rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold text-text mb-4">Basic Member Card</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
{`import UniversalCard, { MemberCardData } from './UniversalCard';

const memberData: MemberCardData = {
  type: 'member',
  image: '/path/to/image.jpg',
  name: 'John Doe',
  role: 'Developer',
  description: 'A passionate developer...',
  socialLinks: {
    linkedin: 'https://linkedin.com/in/johndoe',
    email: 'john@example.com'
  }
};

<UniversalCard data={memberData} variant="gradient" hover={true} />`}
            </pre>
          </div>

          <div className="bg-surface rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold text-text mb-4">Assignment Card with Submission</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
{`const assignmentData: AssignmentCardData = {
  type: 'assignment',
  title: 'Build a Todo App',
  description: 'Create a todo application...',
  dueDate: new Date('2024-12-31'),
  submission: {
    content: 'I have completed the assignment...',
    submittedAt: new Date('2024-12-25'),
    grade: 95,
    feedback: 'Excellent work!'
  },
  onSubmit: (id, content) => {
    // Handle submission
    console.log('Submitting:', id, content);
  }
};

<UniversalCard data={assignmentData} variant="outlined" />`}
            </pre>
          </div>

          <div className="bg-surface rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold text-text mb-4">Available Variants</h3>
            <ul className="list-disc list-inside space-y-2 text-text-secondary">
              <li><strong>default:</strong> Standard card with subtle shadow</li>
              <li><strong>elevated:</strong> Card with more prominent shadow</li>
              <li><strong>outlined:</strong> Card with prominent border</li>
              <li><strong>gradient:</strong> Card with gradient background</li>
            </ul>
          </div>

          <div className="bg-surface rounded-lg p-6 border border-border">
            <h3 className="text-lg font-semibold text-text mb-4">Card Types</h3>
            <ul className="list-disc list-inside space-y-2 text-text-secondary">
              <li><strong>member:</strong> Team member cards with image, role, and social links</li>
              <li><strong>mission:</strong> Mission/vision cards with icon and description</li>
              <li><strong>video:</strong> Video cards with YouTube embed</li>
              <li><strong>assignment:</strong> Assignment cards with submission functionality</li>
              <li><strong>notes:</strong> Note cards with tags and edit/delete actions</li>
              <li><strong>quiz:</strong> Quiz cards with difficulty and start functionality</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversalCardExamples;
