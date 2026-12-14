import { Play } from "lucide-react";
import type { Article } from "./articles";

export default function NewsCover({
  article,
  locale,
  className,
  loading,
}: {
  article: Article;
  locale: keyof Article["content"];
  className: string;
  loading?: "lazy";
}) {
  const index = article.coverImageIndex ?? 0;
  const src = article.images[index];
  if (!src) return null;

  const dimensions = article.imageDimensions?.[index];
  const image = (
    <img
      src={src}
      alt=""
      width={dimensions?.width ?? 1448}
      height={dimensions?.height ?? 1086}
      loading={loading}
      decoding="async"
      className={className}
    />
  );

  if (!article.videoSrc) return image;

  return (
    <div className="relative">
      {image}
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-black/75 px-2.5 py-1 text-sm font-medium text-white">
        <Play aria-hidden="true" className="size-3 fill-current" />
        {locale === "zh" ? "视频" : "Video"}
      </span>
    </div>
  );
}
