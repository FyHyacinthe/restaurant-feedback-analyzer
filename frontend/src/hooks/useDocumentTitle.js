import { useEffect } from 'react';

const BASE = 'Restaurant Feedback Analyzer';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : BASE;
  }, [title]);
}
