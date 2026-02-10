import { videoData } from "../data/videos";
import { usePlayer } from "../context/PlayerContext";

export default function RelatedList() {
  const { currentVideo, setCurrentVideo } = usePlayer();

  if (!currentVideo) return null;

  // Find same category videos
  const categoryGroup = videoData.find(
    (group) => group.category.slug === currentVideo.category.slug
  );

  if (!categoryGroup) return null;

  return (
    <div className="bg-black text-white px-4 pt-4 pb-24">
      <h3 className="text-sm font-semibold mb-3">
        More from {currentVideo.category.name}
      </h3>

      <div className="space-y-4">
        {categoryGroup.contents.map((video) => (
          <div
            key={video.slug}
            className="flex gap-3 cursor-pointer"
            onClick={() =>
              setCurrentVideo({ ...video, category: currentVideo.category })
            }
          >
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-32 h-20 object-cover rounded"
            />
            <p className="text-sm leading-snug line-clamp-2">
              {video.title}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
