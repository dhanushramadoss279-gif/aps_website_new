import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { FALLBACK_SETTINGS, type SiteSettings } from '../config/site';
import { api } from '../lib/api';
import catalog from '../data/catalog.json';
import servicesData from '../data/services.json';

export interface ServiceItem {
  _id?: string;
  slug: string;
  title: string;
  shortTitle?: string;
  category?: string;
  icon?: string;
  image?: string;
  summary?: string;
  description?: string;
  features?: string[];
}
export interface ProjectItem {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  kind: 'project' | 'product';
  image: string;
  description?: string;
  location?: string;
  featured?: boolean;
}

interface SiteData {
  settings: SiteSettings;
  services: ServiceItem[];
  projects: ProjectItem[];
  heroImages: string[];
  /** true when live data came from the API; false = bundled fallback */
  live: boolean;
}

const fallback: SiteData = {
  settings: FALLBACK_SETTINGS,
  services: servicesData as ServiceItem[],
  projects: catalog.items as ProjectItem[],
  heroImages: catalog.hero,
  live: false,
};

const Ctx = createContext<SiteData>(fallback);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(fallback);

  useEffect(() => {
    let cancelled = false;
    Promise.allSettled([
      api<SiteSettings>('/api/settings'),
      api<{ items: ServiceItem[] }>('/api/services'),
      api<{ items: ProjectItem[] }>('/api/projects'),
    ]).then(([s, sv, p]) => {
      if (cancelled) return;
      setData((d) => ({
        ...d,
        settings:
          s.status === 'fulfilled'
            ? {
                ...FALLBACK_SETTINGS,
                ...Object.fromEntries(Object.entries(s.value).filter(([, v]) => v !== '' && v != null)),
                social: { ...s.value.social },
              }
            : d.settings,
        services: sv.status === 'fulfilled' && sv.value.items.length ? sv.value.items : d.services,
        projects: p.status === 'fulfilled' && p.value.items.length ? p.value.items : d.projects,
        live: s.status === 'fulfilled',
      }));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(() => data, [data]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSite = () => useContext(Ctx);
