import { cn } from "@/lib/utils";

interface EventCoverImageProps {
  thumbnailUrl?: string;
  title: string;
  className?: string;
  imageClassName?: string;
}

export function EventCoverImage({
  thumbnailUrl,
  title,
  className,
  imageClassName,
}: EventCoverImageProps) {
  if (thumbnailUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={thumbnailUrl}
        alt={title}
        className={cn("h-full w-full object-cover", imageClassName, className)}
      />
    );
  }

  return (
    <div
      aria-label={title}
      className={cn(
        "relative h-full w-full overflow-hidden bg-dokum-gradient",
        className
      )}
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/12" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-1/4 bottom-4 h-16 w-16 rounded-full bg-white/10" />
    </div>
  );
}
