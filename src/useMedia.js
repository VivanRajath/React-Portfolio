import { useEffect, useState } from 'react';

// Follows a media query. Without matchMedia it returns the fallback.
export default function useMedia(query, fallback = true) {
  const [matches, setMatches] = useState(() => (window.matchMedia ? window.matchMedia(query).matches : fallback));
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}
