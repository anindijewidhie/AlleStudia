import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'AlleStudia Learning Environment',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF9F7] via-[#F4F1EA] to-[#ECEAE4] dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800 border border-zinc-200 dark:border-zinc-800 p-8 text-center ${className}`}
      >
        <div className="flex items-center gap-1.5 mb-3" aria-hidden="true">
          <span className="h-2.5 w-6 rounded-sm bg-[#E8341A]" />
          <span className="h-2.5 w-6 rounded-sm bg-[#F5C518]" />
          <span className="h-2.5 w-6 rounded-sm bg-[#2DB84B]" />
        </div>
        <BookOpen className="w-7 h-7 text-zinc-700 dark:text-zinc-300 mb-2" aria-hidden="true" />
        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{fallbackTitle}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
