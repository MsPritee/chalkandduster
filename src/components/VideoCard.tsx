import React from 'react';

interface VideoCardProps {
  title: string;
  description: string;
  videoId: string;
}

const VideoCard: React.FC<VideoCardProps> = ({ title, description, videoId }) => {
  return (
    <div className="bg-background rounded-2xl shadow-theme-lg overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-theme-xl border border-border w-full">
      {/* YouTube Embed */}
      <div className="aspect-video bg-surface relative">
        <iframe
          className="w-full h-full "
          src={`https://www.youtube.com/embed/${videoId}`}
          title={title}
          allowFullScreen
          loading="lazy"
        ></iframe>
      </div>

      {/* Video Details */}
      <div className="p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-text mb-2 sm:mb-3 line-clamp-2">{title}</h3>
        <p className="text-sm sm:text-base text-text-secondary leading-relaxed line-clamp-3">{description}</p>
      </div>
    </div>
  );
};

export default VideoCard;