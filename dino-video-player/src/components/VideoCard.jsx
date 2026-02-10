import { useState, useEffect, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function VideoCard({ video, category }) {
  const { setCurrentVideo } = usePlayer();
  const [isVisible, setIsVisible] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const cardRef = useRef(null);

  // Intersection Observer for lazy loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "50px" }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className="px-4 cursor-pointer group mb-6"
      onClick={() => setCurrentVideo({ ...video, category })}
    >
      <div className="relative rounded-2xl overflow-hidden bg-gray-900 shadow-lg transform transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-2xl">
        {/* Thumbnail Container */}
        <div className="relative w-full h-52 bg-gray-800">
          {isVisible && (
            <>
              {/* Loading skeleton */}
              {!imageLoaded && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800" />
              )}
              
              {/* Actual image */}
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className={`w-full h-full object-cover transition-opacity duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setImageLoaded(true)}
                loading="lazy"
              />
            </>
          )}
          
          {/* Gradient overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Duration badge */}
          <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/90 backdrop-blur-sm rounded-md text-white text-xs font-semibold">
            {video.duration || "3:45"}
          </div>

          {/* Category badge */}
          <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 bg-white/95 backdrop-blur-sm rounded-full shadow-lg">
            {category.iconUrl && (
              <img
                src={category.iconUrl}
                alt={category.name}
                className="w-4 h-4"
              />
            )}
            <span className="text-gray-900 text-xs font-semibold">
              {category.name}
            </span>
          </div>

          {/* Play button overlay on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="w-16 h-16 flex items-center justify-center rounded-full bg-blue-600/90 backdrop-blur-sm transform group-hover:scale-110 transition-transform duration-300 shadow-xl">
              <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Video Info */}
        <div className="p-3 bg-gray-900">
          <h3 className="text-white text-base font-semibold leading-snug line-clamp-2 mb-1 group-hover:text-blue-400 transition-colors">
            {video.title}
          </h3>
          
          {/* Mock metadata */}
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>{Math.floor(Math.random() * 900 + 100)}K views</span>
            <span>•</span>
            <span>{Math.floor(Math.random() * 7 + 1)} days ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}