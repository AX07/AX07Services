import { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'motion/react';
import { Nav } from './components/Nav';
import { PreviewQuiz } from './components/PreviewQuiz';
import { FooterReveal } from './sections/FooterReveal';
import { HomePage } from './pages/HomePage';
import { usePath } from './lib/router';
import { applyLang, langOf, useLang } from './i18n';
import { applyPageMeta } from './lib/seo';
import { projects } from './lib/content';
import demoPreviews from './data/demo-previews.json';

// Secondary pages load on demand so the home page stays light
const WorkPage = lazy(() => import('./pages/WorkPage').then((m) => ({ default: m.WorkPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const ReportPage = lazy(() => import('./pages/ReportPage').then((m) => ({ default: m.ReportPage })));
const DemoPage = lazy(() => import('./pages/DemoPage').then((m) => ({ default: m.DemoPage })));


export default function App() {
  const path = usePath();
  const lang = useLang();
  // Back and forward can land on an address in another language
  useEffect(() => {
    const onPop = () => applyLang(langOf(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const demoSlug = path.startsWith('/demo/') ? decodeURIComponent(path.slice(6).split('/')[0]) : null;
  const isPrivate = path === '/admin' || !!demoSlug;
  const legal = (['privacy', 'terms', 'cookies'] as const).find((s) => path === `/${s}`);
  const notFound = !demoSlug && !legal && !['/', '/work', '/about', '/admin', '/report'].includes(path);

  useEffect(() => {
    applyPageMeta(path);
    const work = demoSlug && new URLSearchParams(window.location.search).get('view') === 'work' ? projects.find((p) => p.id === demoSlug) : undefined;
    if (work) document.title = `${work.title}, built by ax07 | ax07.dev`;
    else if (demoSlug) document.title = demoPreviews.find((d) => d.slug === demoSlug)?.title ?? `Preview — ${demoSlug} | ax07.dev`;
    else if (path === '/admin') document.title = 'Admin | ax07.dev';
    else if (path === '/report') document.title = 'Website report | ax07.dev';
    else if (notFound) document.title = 'Page not found | ax07.dev';
    // Admin and client previews stay out of search results
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isPrivate || notFound || path === '/report') {
      if (!robots) {
        robots = document.createElement('meta');
        robots.name = 'robots';
        document.head.appendChild(robots);
      }
      robots.content = 'noindex, nofollow';
    } else {
      robots?.remove();
    }
  }, [path, demoSlug, isPrivate, notFound, lang]);

  if (demoSlug) {
    return (
      <Suspense fallback={null}>
        <DemoPage slug={demoSlug} />
      </Suspense>
    );
  }

  if (path === '/admin') {
    return (
      <Suspense fallback={null}>
        <AdminPage />
      </Suspense>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="grain">
        <Nav />
        {notFound ? (
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <NotFoundPage />
          </Suspense>
        ) : legal ? (
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <LegalPage slug={legal} />
          </Suspense>
        ) : path === '/report' ? (
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            <ReportPage />
          </Suspense>
        ) : path === '/work' || path === '/about' ? (
          <Suspense fallback={<div className="min-h-[100svh]" />}>
            {path === '/work' ? <WorkPage /> : <AboutPage />}
          </Suspense>
        ) : (
          <HomePage />
        )}
        <FooterReveal />
        <PreviewQuiz />
      </div>
    </MotionConfig>
  );
}
