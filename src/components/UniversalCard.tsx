import React, { useState } from 'react';
import { Calendar, CheckCircle, Mail, Linkedin, FileText } from 'lucide-react';
import Typography from './global/ui/AdvancedTypography';

// Base card props that all cards share
export interface BaseCardProps {
  variant?: 'default' | 'elevated' | 'outlined' | 'gradient';
  padding?: 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  className?: string;
  onClick?: () => void;
  delay?: string;
}

// Member card specific props
export interface MemberCardData {
  type: 'member';
  image: string;
  name: string;
  role: string;
  description: string;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

// Mission card specific props
export interface MissionCardData {
  type: 'mission';
  icon: React.ReactNode;
  title: string;
  description: string;
}

// Video card specific props
export interface VideoCardData {
  type: 'video';
  title: string;
  description: string;
  videoId: string;
}

// Assignment card specific props
export interface AssignmentCardData {
  type: 'assignment';
  title: string;
  description: string;
  dueDate: Date;
  submission?: {
    content: string;
    submittedAt: Date;
    grade?: number;
    feedback?: string;
  };
  onSubmit?: (assignmentId: string, content: string) => void;
}

// Notes card specific props
export interface NotesCardData {
  type: 'notes';
  title: string;
  description: string;
  icon: React.ReactNode;
  onStartLearning?: () => void;
}

// Quiz card specific props
export interface QuizCardData {
  type: 'quiz';
  title: string;
  description: string;
  questionCount: number;
  timeLimit?: number;
  difficulty?: 'easy' | 'medium' | 'hard';
  icon?: React.ReactNode;
  onStart?: () => void;
}

// Union type for all card data types
export type CardData = MemberCardData | MissionCardData | VideoCardData | AssignmentCardData | NotesCardData | QuizCardData;

// Combined props for the UniversalCard component
export interface UniversalCardProps extends BaseCardProps {
  data: CardData;
}

const UniversalCard: React.FC<UniversalCardProps> = ({
  data,
  variant = 'default',
  padding = 'md',
  hover = false,
  className = '',
  onClick,
  delay = '0s'
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submissionContent, setSubmissionContent] = useState('');

  // Base classes that apply to all cards
  const baseClasses = `
    relative group
    rounded-2xl
    transition-all duration-500 ease-out
    backdrop-blur-sm
    ${hover ? 'cursor-pointer' : ''}
    ${className}
  `;

  // Variant classes
  const variantClasses = {
    default: 'bg-surface border border-border shadow-theme-sm hover:shadow-theme-lg',
    elevated: 'bg-surface border border-border shadow-theme-lg hover:shadow-theme-xl',
    outlined: 'bg-background border-2 border-border shadow-theme-sm hover:shadow-theme-lg',
    gradient: 'bg-gradient-to-br from-background via-surface to-primary/10 border border-border shadow-theme-lg hover:shadow-theme-xl',
  };

  // Padding classes
  const paddingClasses = {
    sm: 'p-4',
    md: 'p-4 sm:p-5 lg:p-6',
    lg: 'p-6 sm:p-8',
    xl: 'p-8 sm:p-10',
  };

  // Hover effects
  const hoverClasses = hover 
    ? 'hover:transform hover:scale-[1.02] hover:-translate-y-1' 
    : '';

  const classes = `
    ${baseClasses}
    ${variantClasses[variant]}
    ${paddingClasses[padding]}
    ${hoverClasses}
  `.trim().replace(/\s+/g, ' ');

  // Member Card Implementation
  if (data.type === 'member') {
    return (
      <div 
        className={classes}
        style={{ animationDelay: delay }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
      >
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        {/* Image container */}
        <div className="relative h-64 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-surface/80 z-10" />
          <img 
            src={data.image} 
            alt={data.name} 
            className={`
              w-full h-full object-cover object-center
              transform transition-all duration-700 ease-out
              ${isHovered ? 'scale-110' : 'scale-100'}
            `}
          />
          
          {/* Social links overlay */}
          {data.socialLinks && (
            <div className={`
              absolute bottom-4 left-4 right-4 flex justify-center gap-3
              transform transition-all duration-500 ease-out
              ${isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}
            `}>
              {data.socialLinks.linkedin && (
                <a 
                  href={data.socialLinks.linkedin}
                  className="w-10 h-10 bg-primary/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-primary transition-colors duration-300"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {data.socialLinks.email && (
                <a 
                  href={`mailto:${data.socialLinks.email}`}
                  className="w-10 h-10 bg-secondary/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-secondary transition-colors duration-300"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Mail className="w-5 h-5" />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="relative p-6 space-y-4">
          <div className="space-y-2">
            <Typography 
              variant="h3" 
              size="xl" 
              weight="semibold"
              className="group-hover:text-primary transition-colors duration-300"
            >
              {data.name}
            </Typography>
            
            <Typography 
              variant="p" 
              size="sm"
              weight="medium"
              className="text-primary"
            >
              {data.role}
            </Typography>
          </div>
          
          <Typography 
            variant="p" 
            color="text-secondary"
            className="leading-relaxed text-sm"
          >
            {data.description}
          </Typography>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-2 right-2 w-12 h-12 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="absolute bottom-2 left-2 w-8 h-8 bg-gradient-to-tr from-secondary/20 to-transparent rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-700 delay-100" />
        
        {/* Shine effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
      </div>
    );
  }

  // Mission Card Implementation
  if (data.type === 'mission') {
    return (
      <div 
        className={classes}
        style={{ animationDelay: delay }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
      >
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Icon container */}
        <div className="relative mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 group-hover:from-primary/20 group-hover:to-secondary/20 transition-all duration-500">
            <div className="text-primary group-hover:scale-110 transition-transform duration-300">
              {data.icon}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative space-y-4">
          <Typography 
            variant="h3" 
            size="xl" 
            weight="semibold"
            className="group-hover:text-primary transition-colors duration-300"
          >
            {data.title}
          </Typography>
          
          <Typography 
            variant="p" 
            color="text-secondary"
            className="leading-relaxed"
          >
            {data.description}
          </Typography>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100" />
      </div>
    );
  }

  // Video Card Implementation
  if (data.type === 'video') {
    return (
      <div className={classes} onClick={onClick}>
        {/* YouTube Embed */}
        <div className="aspect-video bg-surface relative rounded-t-2xl overflow-hidden">
          <iframe
            className="w-full h-full"
            src={`https://www.youtube.com/embed/${data.videoId}`}
            title={data.title}
            allowFullScreen
            loading="lazy"
          ></iframe>
        </div>

        {/* Video Details */}
        <div className="p-4 sm:p-6">
          <Typography 
            variant="h3" 
            size="lg" 
            weight="bold"
            className="mb-2 sm:mb-3 line-clamp-2"
          >
            {data.title}
          </Typography>
          <Typography 
            variant="p" 
            color="text-secondary"
            className="leading-relaxed line-clamp-3 text-sm sm:text-base"
          >
            {data.description}
          </Typography>
        </div>
      </div>
    );
  }

  // Assignment Card Implementation
  if (data.type === 'assignment') {
    const isOverdue = new Date() > data.dueDate;
    const isSubmitted = !!data.submission;

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (submissionContent.trim() && data.onSubmit) {
        data.onSubmit('assignment-id', submissionContent);
        setShowSubmitForm(false);
        setSubmissionContent('');
      }
    };

    return (
      <div className={classes}>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <Typography 
              variant="h3" 
              size="lg" 
              weight="bold"
              className="truncate"
            >
              {data.title}
            </Typography>
            <Typography 
              variant="p" 
              color="text-secondary"
              className="text-xs sm:text-sm mt-1 sm:mt-2 leading-relaxed line-clamp-2"
            >
              {data.description}
            </Typography>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 sm:mt-4 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5 sm:gap-2 bg-white/50 rounded-lg px-2 sm:px-3 py-1">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500 flex-shrink-0" />
                <span className="font-medium text-gray-700">Due: {data.dueDate.toLocaleDateString()}</span>
              </div>
              {isOverdue && !isSubmitted && (
                <span className="bg-red-100 text-red-700 font-semibold px-2 sm:px-3 py-1 rounded-full text-xs">Overdue</span>
              )}
              {isSubmitted && (
                <span className="bg-green-100 text-green-700 font-semibold px-2 sm:px-3 py-1 rounded-full text-xs">Submitted</span>
              )}
            </div>
          </div>
          {!isSubmitted && data.onSubmit && (
            <button
              onClick={() => setShowSubmitForm(true)}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-xs sm:text-sm w-full sm:w-auto"
            >
              Submit
            </button>
          )}
        </div>

        {data.submission && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 shadow-inner">
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-green-100 p-2 rounded-full">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <span className="text-lg font-semibold text-green-900">Submitted</span>
            </div>
            <Typography variant="p" color="text" className="leading-relaxed text-sm">
              {data.submission.content}
            </Typography>
            <Typography variant="p" color="text-secondary" className="text-xs mt-2 font-medium bg-green-100 px-3 py-1 rounded-full inline-block">
              Submitted on {data.submission.submittedAt.toLocaleDateString()}
            </Typography>
            {data.submission.grade !== undefined && (
              <Typography variant="p" color="text" className="text-sm font-bold mt-3 bg-green-200 px-3 py-1 rounded-full inline-block">
                Grade: {data.submission.grade}/100
              </Typography>
            )}
            {data.submission.feedback && (
              <div className="mt-4 p-3 bg-white rounded-xl border border-green-300 shadow-sm">
                <Typography variant="p" weight="semibold" color="text" className="mb-1 text-sm">Feedback:</Typography>
                <Typography variant="p" color="text" className="text-sm">
                  {data.submission.feedback}
                </Typography>
              </div>
            )}
          </div>
        )}

        {showSubmitForm && (
          <form onSubmit={handleSubmit} className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-200 shadow-lg">
            <Typography variant="h3" size="lg" weight="bold" className="mb-4">Submit Assignment</Typography>
            <textarea
              value={submissionContent}
              onChange={(e) => setSubmissionContent(e.target.value)}
              placeholder="Enter your assignment submission..."
              className="w-full border border-blue-300 rounded-xl px-4 py-3 h-40 bg-white/50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
            <div className="flex gap-3 mt-4">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setShowSubmitForm(false)}
                className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-gray-600 hover:to-gray-700 shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  // Notes Card Implementation
  if (data.type === 'notes') {
    return (
      <div className={`${classes} h-full min-h-[200px] flex flex-col`} onClick={onClick}>
        <div className="flex items-center gap-3 mb-3">
          {data.icon && (
            <div className="p-2 bg-primary/10 rounded-lg border border-border flex-shrink-0">
              {data.icon}
            </div>
          )}
          <Typography 
            variant="h3" 
            size="lg" 
            weight="semibold"
            className="leading-tight text-text"
          >
            {data.title}
          </Typography>
        </div>
        
        <Typography 
          variant="p" 
          color="text-secondary"
          className="leading-relaxed text-sm text-justify mb-4 flex-grow"
        >
          {data.description}
        </Typography>

        {data.onStartLearning && (
          <div className="flex justify-center mt-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                data.onStartLearning?.();
              }}
              className="text-primary font-medium hover:text-primary/80 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              Start Learning
            </button>
          </div>
        )}
      </div>
    );
  }

  // Quiz Card Implementation
  if (data.type === 'quiz') {
    const difficultyColors = {
      easy: 'bg-green-100 text-green-700',
      medium: 'bg-yellow-100 text-yellow-700',
      hard: 'bg-red-100 text-red-700',
    };

    return (
      <div className={`${classes} h-full min-h-[200px] flex flex-col`} onClick={onClick}>
        <div className="flex items-center gap-3 mb-3">
          {data.icon && (
            <div className="p-2 bg-primary/10 rounded-lg border border-border flex-shrink-0">
              {data.icon}
            </div>
          )}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Typography 
              variant="h3" 
              size="lg" 
              weight="semibold"
              className="leading-tight"
            >
              {data.title}
            </Typography>
            {data.difficulty && (
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${difficultyColors[data.difficulty]} flex-shrink-0`}>
                {data.difficulty}
              </span>
            )}
          </div>
        </div>
        
        <Typography 
          variant="p" 
          color="text-secondary"
          className="leading-relaxed text-sm text-justify mb-4 flex-grow"
        >
          {data.description}
        </Typography>

        {data.onStart && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              data.onStart?.();
            }}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-lg font-medium hover:from-primary/90 hover:to-secondary/90 shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200 text-sm mt-auto"
          >
            Start Quiz
          </button>
        )}
      </div>
    );
  }

  // Fallback for unknown card types
  return (
    <div className={classes} onClick={onClick}>
      <Typography variant="p" color="text-secondary">
        Unknown card type
      </Typography>
    </div>
  );
};

export default UniversalCard;
