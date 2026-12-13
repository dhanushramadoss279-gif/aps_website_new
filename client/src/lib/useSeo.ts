import { useEffect } from 'react';
import { SITE_URL } from '../config/site';

export function useSeo(title: string, description?: string) {
  useEffect(() => {
    document.title = title.includes('APS') ? title : `${title} | APS Fabrication`;
    if (description) {
      let m = document.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (!m) {
        m = document.createElement('meta');
        m.name = 'description';
        document.head.appendChild(m);
      }
      m.content = description;
    }
    if (SITE_URL) {
      let l = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!l) {
        l = document.createElement('link');
        l.rel = 'canonical';
        document.head.appendChild(l);
      }
      l.href = SITE_URL + location.pathname;
    }
  }, [title, description]);
}
