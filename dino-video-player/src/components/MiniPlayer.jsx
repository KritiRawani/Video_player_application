import { useRef, useState, useEffect } from "react";
import { usePlayer } from "../context/PlayerContext";

export default function MiniPlayer({ videoRef, isPlaying, setIsPlaying }) {
  const { currentVideo, setCurrentVideo, setIsMini } = usePlayer();
  const playerRef = useRef(null);
  
  // Position state - start at bottom right
  const [position, setPosition] = useState({ 
    x: window.innerWidth - 304, // 288px width + 16px margin
    y: window.innerHeight - 176  // 160px height + 16px margin
  });
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  if (!currentVideo) return null;

  // Handle pointer down (mouse or touch)
  const handlePointerDown = (e) => {
    setIsDragging(true);
    const rect = playerRef.current.getBoundingClientRect();
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    
    setDragOffset({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  // Handle pointer move
  const handlePointerMove = (e) => {
    if (!isDragging) return;
    
    e.preventDefault(); // Prevent scrolling while dragging
    
    const clientX = e.clientX || e.touches?.[0]?.clientX;
    const clientY = e.clientY || e.touches?.[0]?.clientY;
    
    const newX = Math.max(0, Math.min(window.innerWidth - 288, clientX - dragOffset.x));
    const newY = Math.max(0, Math.min(window.innerHeight - 160, clientY - dragOffset.y));
    
    setPosition({ x: newX, y: newY });
  };

  // Handle pointer up
  const handlePointerUp = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // Snap to nearest edge (left or right)
    const snapMargin = 50;
    const windowWidth = window.innerWidth;
    const windowHeight = window.innerHeight;
    let newPos = { ...position };
    
    // Horizontal snapping
    if (position.x < snapMargin) {
      newPos.x = 16;
    } else if (position.x > windowWidth - 288 - snapMargin) {
      newPos.x = windowWidth - 288 - 16;
    }
    
    // Vertical snapping (keep away from edges)
    if (position.y < 16) {
      newPos.y = 16;
    } else if (position.y > windowHeight - 160 - snapMargin) {
      newPos.y = windowHeight - 160 - 16;
    }
    
    setPosition(newPos);
  };

  // Global event listeners for drag
  useEffect(() => {
    if (isDragging) {
      const handleMove = (e) => handlePointerMove(e);
      const handleUp = () => handlePointerUp();
      
      window.addEventListener("mousemove", handleMove);
      window.addEventListener("mouseup", handleUp);
      window.addEventListener("touchmove", handleMove, { passive: false });
      window.addEventListener("touchend", handleUp);
      
      return () => {
        window.removeEventListener("mousemove", handleMove);
        window.removeEventListener("mouseup", handleUp);
        window.removeEventListener("touchmove", handleMove);
        window.removeEventListener("touchend", handleUp);
      };
    }
  }, [isDragging, dragOffset]);

  const togglePlay = () => {
    if (!videoRef?.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleExpand = () => {
    setIsMini(false);
  };

  return (
    <div
      ref={playerRef}
      onMouseDown={handlePointerDown}
      onTouchStart={handlePointerDown}
      style={{ 
        left: position.x, 
        top: position.y,
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'none', // Prevent default touch behavior
      }}
      className="fixed w-72 h-40 bg-black rounded-xl overflow-hidden shadow-2xl z-[9999] transition-shadow hover:shadow-blue-500/20"
    >
      {/* Video Preview - Click to expand */}
      <div 
        className="relative w-full h-full cursor-pointer"
        onClick={handleExpand}
      >
        <video
          ref={videoRef}
          src={currentVideo.videoSrc}
          className="w-full h-full object-cover pointer-events-none"
          playsInline
        />
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40" />
        
        {/* Center Play/Pause Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            togglePlay();
          }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition"
        >
          {isPlaying ? (
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
            </svg>
          ) : (
            <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>
        
        {/* Expand hint icon */}
        <div className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-black/30 backdrop-blur-sm">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </div>
      </div>

      {/* Bottom Info Bar */}
      <div className="absolute bottom-0 left-0 right-0 px-3 py-2 flex items-center justify-between bg-gradient-to-t from-black to-transparent pointer-events-none">
        <p className="text-white text-xs font-medium truncate flex-1 mr-2 pointer-events-none">
          {currentVideo.title}
        </p>
        
        {/* Close button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setCurrentVideo(null);
            setIsMini(false);
          }}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition flex-shrink-0 pointer-events-auto"
        >
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Drag Indicator Bar */}
      {!isDragging && (
        <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-white/30 rounded-full pointer-events-none" />
      )}

      {/* Dragging overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-blue-500/10 pointer-events-none" />
      )}
    </div>
  );
}