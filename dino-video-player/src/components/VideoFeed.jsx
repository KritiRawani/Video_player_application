import { videoData } from "../data/videos";
import VideoCard from "./VideoCard";

export default function VideoFeed() {
  return (
    <div className="space-y-6">
      {videoData.map((group) => (
        <div key={group.category.slug}>
          {/* Category Header */}
          <div className="flex items-center gap-2 px-4 mb-3">
            <img
              src={group.category.iconUrl}
              alt={group.category.name}
              className="w-6 h-6"
            />
            <h2 className="text-lg font-semibold">
              {group.category.name}
            </h2>
          </div>

          {/* Videos */}
          <div className="space-y-4">
            {group.contents.map((video) => (
              <VideoCard
                key={video.slug}
                video={video}
                category={group.category}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
