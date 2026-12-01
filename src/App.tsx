/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { EcoEarthStoryPage } from './components/EcoEarthStoryPage';
import { PublicSite } from './components/PublicSite';
import { SeoHead } from './components/SeoHead';
import { DEFAULT_PUBLIC_SITE_BUNDLE } from './data/defaultSiteData';
import type { PublicSiteBundle } from './types/limestone';

type ViewMode = 'public' | 'story' | 'admin';

function resolveViewModeFromPath(pathname: string): ViewMode {
  if (pathname.startsWith('/admin')) return 'admin';
  if (pathname.startsWith('/story')) return 'story';
  return 'public';
}

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    resolveViewModeFromPath(window.location.pathname)
  );
  const [siteData, setSiteData] = useState<PublicSiteBundle>(
    DEFAULT_PUBLIC_SITE_BUNDLE
  );

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/site-data');
      if (!res.ok) {
        return;
      }
      const parsed = (await res.json().catch(() => null)) as PublicSiteBundle | null;
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        setSiteData(parsed);
      }
    } catch {
      // Keep built-in DEFAULT_PUBLIC_SITE_BUNDLE rendered when API/DB is not connected
    }
  }, []);

  useEffect(() => {
    fetchSiteData();
  }, [fetchSiteData]);

  useEffect(() => {
    const onPopState = () => {
      setViewMode(resolveViewModeFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function navigateTo(mode: ViewMode, sectionId?: string) {
    const targetPath =
      mode === 'admin' ? '/admin' : mode === 'story' ? '/story' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setViewMode(mode);

    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0 });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  return (
    <>
      <SeoHead viewMode={viewMode} siteData={siteData} />
      {viewMode === 'admin' ? (
        <AdminDashboard
          onBackToSite={() => navigateTo('public')}
          onDataUpdated={fetchSiteData}
        />
      ) : viewMode === 'story' ? (
        <EcoEarthStoryPage
          settings={siteData.settings}
          onBackToAbout={() => navigateTo('public', 'about')}
          onGoToInquiry={() => navigateTo('public', 'contact')}
        />
      ) : (
        <PublicSite
          data={siteData}
          loading={false}
          error={null}
          onRetry={fetchSiteData}
          onOpenAdmin={() => navigateTo('admin')}
          onOpenStory={() => navigateTo('story')}
        />
      )}
    </>
  );
}
