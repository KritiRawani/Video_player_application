import { useEffect, useState, useRef } from "react";
import { usePlayer } from "../context/PlayerContext";
import PlayerControls from "./PlayerControls";
import RelatedList from "./RelatedList";

export default function VideoPlayer() {
  const { 
    currentVideo, 
    setCurrentVideo, 
    isMini, 
    setIsMini,
    videoRef,      // Get from context - DON'T create new ref here
    isPlaying,
    setIsPlaying
  } = usePlayer();
  
  const containerRef = useRef(null);
  const [showRelated, setShowRelated] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const dragStartY = useRef(0);

  // Only reload video when slug actually changes (not on every re-render)
  useEffect(() => {
    if (!videoRef.current || !currentVideo) return;

    console.log('Loading video:', currentVideo.slug);
    setLoading(true);
    setError(null);
    setIsPlaying(false);

    const video = videoRef.current;

    // CRITICAL: Only set src if it's different
    // Don't call video.load() - this resets currentTime
    if (video.src !== currentVideo.videoSrc) {
      console.log('Setting new video source');
      video.src = currentVideo.videoSrc;
    }

    const handleCanPlay = () => {
      console.log('Video can play');
      setLoading(false);
      
      video.play()
        .then(() => {
          console.log('Playing video');
          setIsPlaying(true);
        })
        .catch(err => {
          console.log("Auto-play blocked:", err.message);
          setIsPlaying(false);
        });
    };

    const handleError = (e) => {
      console.error('Video error:', e);
      setError("Failed to load video");
      setLoading(false);
    };

    const handleLoadedData = () => {
      console.log('Video data loaded, duration:', video.duration);
      setLoading(false);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.addEventListener('loadeddata', handleLoadedData);

    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('Loading timeout - showing video anyway');
        setLoading(false);
      }
    }, 5000);

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.removeEventListener('loadeddata', handleLoadedData);
      clearTimeout(timeout);
    };
  }, [currentVideo?.slug]); // Only re-run when video slug changes, not the whole object

  // Drag handlers
  const handleDragStart = (e) => {
    if (e.target.closest(".controls-area")) return;
    
    setIsDragging(true);
    const clientY = e.type === "touchstart" 
      ? e.touches[0].clientY 
      : e.clientY;
    dragStartY.current = clientY;
  };

  const handleDragMove = (e) => {
    if (!isDragging) return;
    
    const clientY = e.type === "touchmove" 
      ? e.touches[0].clientY 
      : e.clientY;
    
    const delta = clientY - dragStartY.current;
    
    if (delta > 0) {
      setDragY(delta);
    }
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    if (dragY > 150) {
      setIsMini(true);
      setDragY(0);
    } else {
      setDragY(0);
    }
  };

  useEffect(() => {
    return () => {
      setDragY(0);
      setIsDragging(false);
    };
  }, []);

  if (!currentVideo) return null;

  if (error) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center text-white px-6">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-xl font-bold mb-2">Video Loading Failed</h2>
        <p className="text-gray-400 mb-2 text-center">{error}</p>
        <p className="text-sm text-gray-500 mb-6 text-center">
          Video: {currentVideo.videoSrc}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setError(null);
              setLoading(true);
              if (videoRef.current) {
                videoRef.current.src = currentVideo.videoSrc;
              }
            }}
            className="px-6 py-3 bg-gray-700 rounded-lg font-medium hover:bg-gray-600 transition"
          >
            Retry
          </button>
          <button
            onClick={() => {
              setCurrentVideo(null);
              setError(null);
            }}
            className="px-6 py-3 bg-blue-600 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {!isMini && (
        <div 
          ref={containerRef}
          className="fixed inset-0 bg-black z-50 flex flex-col transition-transform duration-300 ease-out"
          style={{ 
            transform: `translateY(${dragY}px)`,
            opacity: 1 - (dragY / 400)
          }}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
          onTouchMove={handleDragMove}
          onTouchEnd={handleDragEnd}
        >
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
            <button
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition"
              onClick={() => setCurrentVideo(null)}
            >
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            {isDragging && dragY > 50 && (
              <div className="text-white/70 text-sm font-medium">
                Release to minimize
              </div>
            )}
            
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm hover:bg-white/20 transition">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>

          {/* Video Container */}
          <div
            className="relative w-full bg-black flex-shrink-0"
            style={{ 
              height: showRelated ? '40vh' : '50vh',
              transition: 'height 0.3s ease'
            }}
            onMouseDown={handleDragStart}
            onTouchStart={handleDragStart}
          >
            {/* Loading overlay */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                  <p className="text-white text-sm">Loading video...</p>
                </div>
              </div>
            )}

            {/* Video element - DO NOT RELOAD on re-render */}
            <video
              ref={videoRef}
              className="w-full h-full object-contain bg-black"
              playsInline
              preload="auto"
            />

            {/* Drag indicator */}
            {!isDragging && !loading && (
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-white/30 rounded-full pointer-events-none" />
            )}

            {/* Controls overlay */}
            {!loading && (
              <div className="controls-area absolute inset-x-0 bottom-0 z-30">
                <PlayerControls
                  videoRef={videoRef}
                  isPlaying={isPlaying}
                  setIsPlaying={setIsPlaying}
                />
              </div>
            )}
          </div>

          {/* Video Info Section */}
          <div className="px-4 py-3 bg-black border-b border-gray-800 flex-shrink-0">
            <h1 className="text-white text-lg font-semibold leading-tight mb-2">
              {currentVideo.title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="px-2 py-1 bg-gray-800 rounded text-xs font-medium">
                {currentVideo.category?.name}
              </span>
              <span>•</span>
              <span>1.2M views</span>
              <span>•</span>
              <span>2 days ago</span>
            </div>
          </div>

          {/* Related Videos */}
          <div 
            className="flex-1 overflow-y-auto bg-black"
            onTouchStart={(e) => {
              const startY = e.touches[0].clientY;
              const handleMove = (moveEvent) => {
                const currentY = moveEvent.touches[0].clientY;
                if (startY - currentY > 50) {
                  setShowRelated(true);
                }
              };
              e.currentTarget.addEventListener('touchmove', handleMove, { once: true });
            }}
          >
            {!showRelated && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                <svg className="w-8 h-8 mb-2 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
                <p className="text-sm">Swipe up for more videos</p>
              </div>
            )}
            <RelatedList />
          </div>
        </div>
      )}
    </>
  );
}