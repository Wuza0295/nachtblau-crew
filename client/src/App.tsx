import { lazy, Suspense, useEffect } from "react";
import { SITE } from "@/lib/site";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const Home = lazy(() => import("./pages/Home"));
const FreeGames = lazy(() => import("./pages/FreeGames"));
const News = lazy(() => import("./pages/News"));
const Forum = lazy(() => import("./pages/Forum"));
const ForumCategory = lazy(() => import("./pages/ForumCategory"));
const ForumThread = lazy(() => import("./pages/ForumThread"));
const NewThread = lazy(() => import("./pages/NewThread"));
const Profile = lazy(() => import("./pages/Profile"));
const ProfileRedirect = lazy(() => import("./pages/ProfileRedirect"));
const About = lazy(() => import("./pages/About"));
const Login = lazy(() => import("./pages/Login"));
const PasswordReset = lazy(() => import("./pages/PasswordReset"));
const Register = lazy(() => import("./pages/Register"));
const ConfirmEmail = lazy(() => import("./pages/ConfirmEmail"));
const SocialHub = lazy(() => import("./pages/social/SocialHub"));
const SocialFluss = lazy(() => import("./pages/social/SocialFluss"));
const SocialKreise = lazy(() => import("./pages/social/SocialKreise"));
const SocialMomente = lazy(() => import("./pages/social/SocialMomente"));
const NotFound = lazy(() => import("@/pages/NotFound"));

function PageLoadingFallback() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      Seite wird geladen …
    </div>
  );
}

function CanonicalMetadata() {
  const [location] = useLocation();

  useEffect(() => {
    const canonicalUrl = new URL(location, `${SITE.url}/`).href;
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.href = canonicalUrl;

    const openGraphUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (openGraphUrl) openGraphUrl.content = canonicalUrl;
  }, [location]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/portal/fluss" component={SocialFluss} />
      <Route path="/portal/kreise" component={SocialKreise} />
      <Route path="/portal/momente" component={SocialMomente} />
      <Route path="/portal" component={SocialHub} />
      <Route>
        <div className="min-h-screen flex flex-col bg-background">
          <Navbar />
          <main className="flex-1">
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/free-games" component={FreeGames} />
              <Route path="/news" component={News} />
              <Route path="/forum" component={Forum} />
              <Route path="/forum/kategorie/:slug" component={ForumCategory} />
              <Route path="/forum/thread/:id" component={ForumThread} />
              <Route path="/forum/neu" component={NewThread} />
              <Route path="/profil" component={ProfileRedirect} />
              <Route path="/profil/:id" component={Profile} />
              <Route path="/ueber-uns" component={About} />
              <Route path="/anmelden" component={Login} />
              <Route path="/registrieren" component={Register} />
              <Route path="/passwort-zuruecksetzen" component={PasswordReset} />
              <Route path="/email-bestaetigen" component={ConfirmEmail} />
              <Route path="/404" component={NotFound} />
              <Route component={NotFound} />
            </Switch>
          </main>
          <Footer />
        </div>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster
            theme="dark"
            toastOptions={{
              style: {
                background: "oklch(0.12 0.03 250)",
                border: "1px solid oklch(0.22 0.04 250)",
                color: "oklch(0.93 0.015 220)",
              },
            }}
          />
          <Suspense fallback={<PageLoadingFallback />}>
            <CanonicalMetadata />
            <Router />
          </Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
