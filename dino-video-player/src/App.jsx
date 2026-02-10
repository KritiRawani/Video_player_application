import VideoPlayer from "./components/VideoPlayer";
import MiniPlayer from "./components/MiniPlayer";
import { usePlayer } from "./context/PlayerContext";
import Home from "./pages/Home";

export default function App() {
  const { isMini, videoRef, isPlaying, setIsPlaying } = usePlayer();

  return (
    <div className="min-h-screen bg-black text-white">
      <Home />
      <VideoPlayer />
      {isMini && (
        <MiniPlayer 
          videoRef={videoRef}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
        />
      )}
    </div>
  );
}