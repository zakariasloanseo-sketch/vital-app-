import React from 'react';
import { Eye, Users, Calendar, ExternalLink, Youtube } from 'lucide-react';
import { ViralVideoResult } from '../types';

interface VideoCardProps {
  video: ViralVideoResult;
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  // Format numbers (e.g. 1.2k)
  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 }).format(num);
  };

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="group bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-indigo-500 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-900/10 flex flex-col h-full">
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={video.thumbnail} 
          alt={video.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-xs font-medium text-white flex items-center gap-1">
          <Eye className="w-3 h-3 text-indigo-400" />
          {formatNumber(video.views)}
        </div>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
        <a 
          href={video.videoUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-[2px]"
        >
          <div className="bg-red-600 text-white rounded-full p-3 shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
            <Youtube className="w-8 h-8 fill-current" />
          </div>
        </a>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-semibold text-white line-clamp-2 leading-tight mb-2 group-hover:text-indigo-400 transition-colors">
          {video.title}
        </h3>
        
        <p className="text-xs text-gray-400 mb-4 line-clamp-2 flex-grow">
          {video.description || "No description available."}
        </p>

        {/* Channel Info */}
        <div className="flex items-center gap-3 mb-4 p-2 bg-gray-900/50 rounded-lg border border-gray-700/50">
          <img 
            src={video.channelAvatar} 
            alt={video.channelTitle} 
            className="w-8 h-8 rounded-full border border-gray-600"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">
              {video.channelTitle}
            </p>
            <p className="text-xs text-green-400 flex items-center gap-1">
              <Users className="w-3 h-3" />
              {video.subscribers} subs
            </p>
          </div>
        </div>

        {/* Footer Meta */}
        <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-700 pt-3 mt-auto">
          <div className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {timeAgo(video.publishedAt)}
          </div>
          <div className="bg-indigo-900/30 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/20 max-w-[120px] truncate">
            #{video.keyword}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoCard;