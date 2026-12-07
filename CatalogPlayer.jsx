function embedUrl(url) {
  const yt = String(url || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;
  const vimeo = String(url || "").match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return "";
}

export default function CatalogPlayer({ item }) {
  if (!item) return null;
  const embed = embedUrl(item.video_url);
  if (embed) {
    return (
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-black">
        <iframe
          src={embed}
          title={item.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }
  if (item.video_url) {
    return (
      <video
        controls
        controlsList="nodownload"
        src={item.video_url}
        className="aspect-video w-full rounded-2xl border border-border bg-black"
      />
    );
  }
  return null;
}