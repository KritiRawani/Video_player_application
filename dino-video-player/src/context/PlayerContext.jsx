import { createContext, useContext, useState, useRef } from "react";

const PlayerContext = createContext();

export function PlayerProvider({ children }) {
  const [currentVideo, setCurrentVideo] = useState(null);
  const [isMini, setIsMini] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // CRITICAL: videoRef must be in context, not local state
  // This prevents the video from reloading when component re-renders
  const videoRef = useRef(null);

  return (
    <PlayerContext.Provider 
      value={{ 
        currentVideo, 
        setCurrentVideo, 
        isMini,
        setIsMini,
        isPlaying,
        setIsPlaying,
        videoRef  // Share the video ref globally
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within PlayerProvider');
  }
  return context;
}