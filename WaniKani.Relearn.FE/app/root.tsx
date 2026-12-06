import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import Header from "./Header/header";
import { LoadingSpinner } from "./components/LoadingSpinner";
import Footer from "./components/Footer";
import { AppSettingsProvider } from "./hooks/useAppSettings";
import { BookmarksProvider } from "./hooks/useBookmarks";
import { WordbookProvider } from "./hooks/useWordbook";

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  let isLoggedIn = false;
  if (typeof document !== 'undefined') {
    const claims = document.cookie.split('; ').find(row => row.startsWith('X-User-Claims='));
    isLoggedIn = !!claims && claims.split('=')[1] !== '';
  }
  return { isLoggedIn };
}


export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Cascadia+Code:ital,wght@0,200..700;1,200..700&family=Noto+Sans+JP:wght@100..900&family=Noto+Serif+JP:wght@200..900&family=Shippori+Mincho&family=Yuji+Mai&family=Zen+Old+Mincho&display=swap",
  },
];

import { CookieConsentBanner } from "./components/CookieConsentBanner";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <AppSettingsProvider>
          <BookmarksProvider>
            <WordbookProvider>
              <div className="brand-accent-strip" aria-hidden="true" />
              <Header />
              <main>
                {children}
              </main>
              <Footer />
              <CookieConsentBanner />
              <ScrollRestoration
                getKey={(location) => {
                  const pathsToPreserve = ["/radicals", "/kanji", "/vocabulary", "/grammar", "/reading-practice", "/search"];
                  if (pathsToPreserve.includes(location.pathname)) {
                    return location.pathname;
                  }
                  return location.key;
                }}
              />
              <Scripts />
            </WordbookProvider>
          </BookmarksProvider>
        </AppSettingsProvider>
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function HydrateFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <LoadingSpinner />
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
