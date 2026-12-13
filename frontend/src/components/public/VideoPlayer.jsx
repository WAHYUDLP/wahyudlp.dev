import { resolveMediaUrl } from '../../api/client';
import { parseVideoEmbedUrl } from '../../utils/videoEmbed';

export default function VideoPlayer({ videoType, videoUrl, videoEmbedUrl, posterUrl, title }) {
  if (videoType === 'upload' && videoUrl) {
    return (
      <div className="overflow-hidden rounded-lg border border-line bg-black dark:border-line-dark">
        <video
          src={resolveMediaUrl(videoUrl)}
          poster={posterUrl ? resolveMediaUrl(posterUrl) : undefined}
          controls
          playsInline
          preload="metadata"
          className="aspect-video w-full"
        >
          Your browser does not support HTML5 video playback.
        </video>
      </div>
    );
  }

  if (videoType === 'embed' && videoEmbedUrl) {
    const embedSrc = parseVideoEmbedUrl(videoEmbedUrl);
    if (!embedSrc) return null;

    return (
      <div className="overflow-hidden rounded-lg border border-line bg-black dark:border-line-dark">
        <iframe
          src={embedSrc}
          title={title ? `${title} demo video` : 'Project demo video'}
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return null;
}
