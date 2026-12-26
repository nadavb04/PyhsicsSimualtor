type Prediction = {
  topicId: string;
  questionId: string;
  partId: string;
  result: 'correct' | 'incorrect';
};

type Track = (payload: {
  website: string;
  hostname: string;
  url: string;
  name?: string;
  data?: Prediction;
}) => Promise<unknown>;

type AnalyticsWindow = Window & {
  umami?: { track: Track };
  navigator: Navigator & { standalone?: boolean };
};

const FIRST_STANDALONE_LAUNCH = 'physics-intuition-first-standalone-launch';
const siteId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim();
const scriptUrl = import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim();
let tracker: Promise<Track | undefined> | undefined;

export function startAnalytics() {
  if (!siteId || !scriptUrl || tracker) return;

  const browser = window as AnalyticsWindow;
  tracker = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.dataset.websiteId = siteId;
    script.dataset.autoTrack = 'false';
    script.onload = () => resolve(browser.umami?.track);
    script.onerror = () => resolve(undefined);
    document.head.append(script);
  });

  void send();
  window.addEventListener('appinstalled', () => void send('pwa-install-signal'));
  if (window.matchMedia('(display-mode: standalone)').matches || browser.navigator.standalone) {
    void trackFirstStandaloneLaunch();
  }
}

export function trackFirstPrediction(prediction: Prediction) {
  void send('first-prediction', prediction);
}

async function trackFirstStandaloneLaunch() {
  try {
    if (localStorage.getItem(FIRST_STANDALONE_LAUNCH)) return;
    if (await send('pwa-first-standalone-launch')) {
      localStorage.setItem(FIRST_STANDALONE_LAUNCH, '1');
    }
  } catch {
    // Storage can be unavailable. A first launch cannot be deduplicated in that case.
  }
}

async function send(name?: string, data?: Prediction) {
  if (!tracker || !siteId) return false;

  try {
    const track = await tracker;
    if (!track) return false;
    await track({
      website: siteId,
      hostname: window.location.hostname,
      url: window.location.pathname,
      ...(name ? { name } : {}),
      ...(data ? { data } : {}),
    });
    return true;
  } catch {
    // An unavailable analytics service must not interrupt the app.
    return false;
  }
}
