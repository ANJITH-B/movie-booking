import { useState } from "react";
import { Film } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";

export function MoviePoster({
  src,
  title,
  className = "",
}: {
  src: string;
  title: string;
  className?: string;
}) {
  return <Poster key={src} src={src} title={title} className={className} />;
}

function Poster({
  src,
  title,
  className,
}: {
  src: string;
  title: string;
  className: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative aspect-3/4 overflow-hidden bg-surface-muted ${className}`}
    >
      {!src || failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-text-secondary">
          <Film aria-hidden="true" className="size-6" />
          {/* <span className="text-xs">{title}</span> */}
        </div>
      ) : (
        <>
          {!loaded && <Skeleton className="absolute inset-0 size-full" />}
          <img
            src={src}
            alt={`${title} poster`}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`size-full object-cover ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        </>
      )}
    </div>
  );
}
