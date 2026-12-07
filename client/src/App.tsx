import { ComponentType, lazy, Suspense, useEffect } from "react";
import { Route, Router, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/Layout";
import NotFound from "./pages/NotFound";
import { DEFAULT_LOCALE, I18nProvider, buildLocalizedPath, isValidLocale } from "./i18n";
import { ROUTER_BASE_PATH } from "./content/url";

const pageLoaders = [
  { path: "/:lang/", load: () => import("./pages/Home") },
  { path: "/:lang/about", load: () => import("./pages/About") },
  { path: "/:lang/products", load: () => import("./pages/Products") },
  { path: "/:lang/products/:slug", load: () => import("./pages/ProductDetail") },
  { path: "/:lang/industry-solutions", load: () => import("./pages/IndustrySolutions") },
  { path: "/:lang/quality", load: () => import("./pages/Quality") },
  { path: "/:lang/contact", load: () => import("./pages/Contact") },
  { path: "/:lang/insights", load: () => import("./pages/Insights") },
  { path: "/:lang/insights/:slug", load: () => import("./pages/InsightsArticle") },
] as const;

type PageRoute = { path: (typeof pageLoaders)[number]["path"]; Page: ComponentType };
const clientRoutes: PageRoute[] = pageLoaders.map(({ path, load }) => ({ path, Page: lazy(load) }));

// The generator resolves the same components before rendering, so the initial
// HTML contains the page itself. Browser navigation still loads pages on demand.
export function loadStaticRoutes(): Promise<PageRoute[]> {
  return Promise.all(pageLoaders.map(async ({ path, load }) => ({ path, Page: (await load()).default })));
}

function Loading() {
  return <div className="flex min-h-screen items-center justify-center" aria-busy="true">
    <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-green-600" />
  </div>;
}

function DefaultRedirect({ root = false }: { root?: boolean }) {
  const [location, navigate] = useLocation();
  useEffect(() => {
    const path = root ? "/" : location.replace(/^\/[^/]+/, "") || "/";
    navigate(buildLocalizedPath(DEFAULT_LOCALE, path) + window.location.search + window.location.hash, { replace: true });
  }, [root, location, navigate]);
  return <Loading />;
}

export default function App({ ssrPath, routes = clientRoutes }: { ssrPath?: string; routes?: PageRoute[] } = {}) {
  return (
    <ErrorBoundary>
      <Router ssrPath={ssrPath} base={ROUTER_BASE_PATH || undefined}>
        <I18nProvider>
          <Layout>
            <Suspense fallback={<Loading />}>
              <Switch>
                <Route path="/" component={() => <DefaultRedirect root />} />
                <Route path="/404" component={NotFound} />
                {routes.map(({ path, Page }) => (
                  <Route key={path} path={path}>
                    {params => isValidLocale(params.lang ?? "") ? <Page /> : <DefaultRedirect />}
                  </Route>
                ))}
                <Route component={NotFound} />
              </Switch>
            </Suspense>
          </Layout>
        </I18nProvider>
      </Router>
    </ErrorBoundary>
  );
}
