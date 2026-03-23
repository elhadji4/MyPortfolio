import { useState, useEffect, useRef } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  eager?: boolean;
}

export default function OptimizedImage({
  src,
  alt,
  className = '',
  width,
  height,
  eager = false
}: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(eager);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (eager) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px',
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [eager]);

  const optimizeSrc = (url: string) => {
    if (!url) return '';

    try {
      if (url.includes('unsplash.com') && !url.includes('q=')) {
        const urlObj = new URL(url);
        urlObj.searchParams.set('auto', 'format');
        urlObj.searchParams.set('fit', 'crop');
        urlObj.searchParams.set('q', '85');

        if (width) {
          urlObj.searchParams.set('w', Math.min(width * 2, 1920).toString());
        }
        if (height) {
          urlObj.searchParams.set('h', (height * 2).toString());
        }

        return urlObj.toString();
      }

      if (url.includes('images.unsplash.com') && !url.includes('q=')) {
        const urlObj = new URL(url);
        urlObj.searchParams.set('q', '85');
        return urlObj.toString();
      }

      return url;
    } catch {
      return url;
    }
  };

  const optimizedSrc = isInView ? optimizeSrc(src) : '';

  return (
    <div className="relative w-full h-full" ref={imgRef}>
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-100 dark:from-gray-700 dark:to-gray-600 animate-pulse"></div>
      )}
      {isInView && optimizedSrc && (
        <img
          src={optimizedSrc}
          alt={alt}
          className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300 w-full h-full`}
          onLoad={() => {
            setIsLoaded(true);
            setHasError(false);
          }}
          onError={() => {
            setHasError(true);
            setIsLoaded(false);
          }}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      )}
    </div>
  );
}
