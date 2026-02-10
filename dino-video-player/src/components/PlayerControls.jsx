import { useEffect, useState, useCallback, useRef } from "react";

export default function PlayerControls({ videoRef, isPlaying, setIsPlaying }) {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const progressBarRef = useRef(null);

  // Update time from video
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => {
      if (!isSeeking) {
        setCurrentTime(video.currentTime);
        setDuration(video.duration || 0);
      }
    };

    const interval = setInterval(updateTime, 100);
    
    video.addEventListener("timeupdate", updateTime);
    video.addEventListener("loadedmetadata", updateTime);
    video.addEventListener("durationchange", updateTime);

    return () => {
      clearInterval(interval);
      video.removeEventListener("timeupdate", updateTime);
      video.removeEventListener("loadedmetadata", updateTime);
      video.removeEventListener("durationchange", updateTime);
    };
  }, [videoRef, isSeeking]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(err => console.error('Play error:', err));
      setIsPlaying(true);
    }
  }, [isPlaying, setIsPlaying, videoRef]);

  const skip = useCallback((seconds) => {
    const video = videoRef.current;
    
    if (!video || !video.duration) {
      console.error('Video not ready');
      return;
    }

    const oldTime = video.currentTime;
    let newTime = oldTime + seconds;
    newTime = Math.max(0, Math.min(video.duration - 0.1, newTime));
    
    video.currentTime = newTime;
    setCurrentTime(newTime);
  }, [videoRef]);

  // Calculate time from mouse/touch position
  const getTimeFromPosition = useCallback((clientX) => {
    if (!progressBarRef.current || !videoRef.current) return 0;
    
    const rect = progressBarRef.current.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return percent * (videoRef.current.duration || 0);
  }, [videoRef]);

  // Seek to position (click)
  const handleSeekClick = useCallback((e) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    
    const time = getTimeFromPosition(e.clientX);
    video.currentTime = time;
    setCurrentTime(time);
  }, [videoRef, getTimeFromPosition]);

  // Start dragging
  const handleSeekStart = useCallback((e) => {
    e.preventDefault();
    setIsSeeking(true);
    
    const video = videoRef.current;
    if (!video || !video.duration) return;
    
    const clientX = e.type === 'touchstart' ? e.touches[0].clientX : e.clientX;
    const time = getTimeFromPosition(clientX);
    
    video.currentTime = time;
    setCurrentTime(time);
  }, [videoRef, getTimeFromPosition]);

  // Dragging
  const handleSeekMove = useCallback((e) => {
    if (!isSeeking) return;
    e.preventDefault();
    
    const video = videoRef.current;
    if (!video || !video.duration) return;
    
    const clientX = e.type === 'touchmove' ? e.touches[0].clientX : e.clientX;
    const time = getTimeFromPosition(clientX);
    
    video.currentTime = time;
    setCurrentTime(time);
  }, [isSeeking, videoRef, getTimeFromPosition]);

  // Stop dragging
  const handleSeekEnd = useCallback(() => {
    setIsSeeking(false);
  }, []);

  // Global drag handlers
  useEffect(() => {
    if (!isSeeking) return;

    const handleMove = (e) => handleSeekMove(e);
    const handleEnd = () => handleSeekEnd();

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);
    window.addEventListener('touchmove', handleMove, { passive: false });
    window.addEventListener('touchend', handleEnd);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isSeeking, handleSeekMove, handleSeekEnd]);

  const handleVolumeChange = useCallback((e) => {
    const video = videoRef.current;
    if (!video) return;
    
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    video.volume = newVolume;
    setIsMuted(newVolume === 0);
  }, [videoRef]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    if (isMuted) {
      video.volume = volume || 0.5;
      setVolume(volume || 0.5);
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume, videoRef]);

  const changePlaybackRate = useCallback((rate) => {
    const video = videoRef.current;
    if (!video) return;
    
    video.playbackRate = rate;
    setPlaybackRate(rate);
    setShowSpeedMenu(false);
  }, [videoRef]);

  const toggleFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    
    if (!document.fullscreenElement) {
      video.requestFullscreen().catch(err => console.error('Fullscreen error:', err));
    } else {
      document.exitFullscreen();
    }
  }, [videoRef]);

  const formatTime = (time) => {
    if (!time || isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative px-4 pb-4 pt-2 text-white bg-gradient-to-t from-black via-black/95 to-transparent">
      {/* Progress Bar */}
      <div className="mb-3">
        <div
          ref={progressBarRef}
          className="relative h-1 bg-white/20 rounded-full cursor-pointer group hover:h-1.5 transition-all"
          onClick={handleSeekClick}
          onMouseDown={handleSeekStart}
          onTouchStart={handleSeekStart}
        >
          {/* Progress fill */}
          <div
            className="absolute h-full bg-red-600 rounded-full transition-all pointer-events-none"
            style={{ width: `${progress}%` }}
          />
          
          {/* Scrubber dot - always visible on mobile, hover on desktop */}
          <div
            className={`absolute top-1/2 transform -translate-y-1/2 w-4 h-4 bg-red-600 rounded-full shadow-lg transition-opacity ${
              isSeeking ? 'opacity-100 scale-125' : 'opacity-100 md:opacity-0 md:group-hover:opacity-100'
            }`}
            style={{ 
              left: `${progress}%`, 
              marginLeft: '-8px',
              cursor: 'grab',
              touchAction: 'none'
            }}
            onMouseDown={handleSeekStart}
            onTouchStart={handleSeekStart}
          />
        </div>
        
        {/* Time Display */}
        <div className="flex justify-between text-xs mt-1.5 text-gray-300 font-medium">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center gap-1">
          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 transition active:scale-95"
            title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          {/* Rewind 10s */}
          <button
            onClick={() => skip(-10)}
            className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition active:scale-95"
            title="Rewind 10 seconds"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
            </svg>
            <span className="absolute text-[10px] font-bold" style={{ marginTop: '2px' }}>
              10
            </span>
          </button>

          {/* Forward 10s */}
          <button
            onClick={() => skip(10)}
            className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition active:scale-95"
            title="Forward 10 seconds"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/>
            </svg>
            <span className="absolute text-[10px] font-bold" style={{ marginTop: '2px' }}>
              10
            </span>
          </button>

          {/* Volume */}
          <div 
            className="relative hidden sm:block"
            onMouseEnter={() => setShowVolumeSlider(true)}
            onMouseLeave={() => setShowVolumeSlider(false)}
          >
            <button
              onClick={toggleMute}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted || volume === 0 ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                </svg>
              )}
            </button>
            
            {showVolumeSlider && (
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 p-2 bg-gray-900/95 backdrop-blur-sm rounded-lg">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="h-20 w-1"
                  style={{ writingMode: 'bt-lr', WebkitAppearance: 'slider-vertical' }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Speed */}
          <div className="relative">
            <button
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="px-3 py-1.5 rounded-md hover:bg-white/10 transition text-sm font-semibold"
              title="Playback speed"
            >
              {playbackRate}x
            </button>
            
            {showSpeedMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowSpeedMenu(false)} />
                <div className="absolute bottom-full right-0 mb-2 py-1 bg-gray-900/95 rounded-lg shadow-xl min-w-[80px] z-50">
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                    <button
                      key={rate}
                      onClick={() => changePlaybackRate(rate)}
                      className={`w-full px-4 py-2 text-sm hover:bg-white/10 ${
                        rate === playbackRate ? 'text-red-500 font-semibold' : ''
                      }`}
                    >
                      {rate === 1 ? 'Normal' : `${rate}x`}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition"
            title="Fullscreen (F)"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}