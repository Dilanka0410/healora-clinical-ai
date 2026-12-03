import React, { useState, useEffect, useRef } from 'react';
import {
  Home,
  Scan,
  History,
  MapPin,
  User,
  Globe,
  X,
  GitCompare,
  Activity,
  RefreshCw,
  ClipboardCheck,
  Play,
  LogOut,
  WifiOff,
  CheckCircle2,
  Upload,
} from 'lucide-react';
import {
  API_BASE_URL,
  LOGO_URL,
  DEMO_VIDEO_EMBED_URL,
  LOCALIZATIONS,
  modalT,
  getLocalizedRole,
  getLocalizedDisease,
  createThumbnailDataUrl,
  dataUrlToFile,
  buildLocalClinicalFallback,
} from './data/clinicalData';
import WelcomeScreen from './components/WelcomeScreen';
import SignUpScreen from './components/SignUpScreen';
import VerifyScreen from './components/VerifyScreen';
import PostVerifyWelcome from './components/PostVerifyWelcome';
import LoginPage from './components/LoginPage';
import HomeTab from './components/HomeTab';
import ScanTab from './components/ScanTab';
import HistoryTab from './components/HistoryTab';
import ClinicsTab from './components/ClinicsTab';
import ProfileTab from './components/ProfileTab';
import ClinicalChatbot from './ClinicalChatbot';
import {
  supabase,
  isSupabaseConfigured,
  isValidUuid,
  resolveActiveSupabaseUserId,
  saveScanToSupabase,
  fetchUserScansFromSupabase,
  fetchPriorScansForComparison,
  deleteScanFromSupabase,
  normalizeSupabaseScanRow,
  computeScanRiskScore,
  computeConsistentRiskTier,
  getRawScanImageUrl,
} from './lib/supabaseClient';

const SESSION_KEY = 'healora_session';
const ONBOARDING_KEY = 'healora_onboarding_done';
const HISTORY_KEY = 'healora_patient_history';
const OFFLINE_QUEUE_KEY = 'healora_offline_queue';
const LANG_KEY = 'healora_lang';
const ZERO_RETENTION_KEY = 'healora_zero_retention';

const OFFLINE_STATUS_COPY = {
  en: {
    offlinePill: 'Offline Mode — Scans will save locally & sync automatically',
    syncingPill: 'Back online — Syncing queued rural scans...',
    syncedPill: (count) => `Synced ${count} offline scan${count > 1 ? 's' : ''} to Healora Engine`,
    queuedSuffix: 'Queued for Sync',
  },
  si: {
    offlinePill: 'නොබැඳි ප්‍රකාරය (Offline) — ස්කෑන් දේශීයව සුරැකී ස්වයංක්‍රීයව සමමුහුර්ත වේ',
    syncingPill: 'අන්තර්ජාලය සම්බන්ධ විය — සුරැකි ස්කෑන් සමමුහුර්ත වෙමින් පවතී...',
    syncedPill: (count) => `නොබැඳි ස්කෑන් ${count}ක් Healora පද්ධතියට සාර්ථකව සමමුහුර්ත විය`,
    queuedSuffix: 'සමමුහුර්ත කිරීමට පෝලිම්ගතයි',
  },
  ta: {
    offlinePill: 'ஆஃப்லைன் நிலை — பரிசோதனைகள் உள்ளூரில் சேமிக்கப்பட்டு தானாக ஒத்திசைக்கப்படும்',
    syncingPill: 'இணையம் இணைக்கப்பட்டது — சேமித்த பரிசோதனைகள் ஒத்திசைக்கப்படுகின்றன...',
    syncedPill: (count) => `${count} ஆஃப்லைன் பரிசோதனை${count > 1 ? 'கள்' : ''} வெற்றிகரமாக ஒத்திசைக்கப்பட்டன`,
    queuedSuffix: 'ஒத்திசைவுக்கு வரிசையில் உள்ளது',
  },
};

const APP_PAGES = ['home', 'scan', 'history', 'clinics', 'profile'];
const PUBLIC_PAGES = ['welcome', 'signin', 'login', 'signup', 'register', 'verify', 'post_welcome'];
const ALL_PAGES = [...PUBLIC_PAGES, ...APP_PAGES, 'onboarding'];
const USERS_STORAGE_KEY = 'healora_registered_users';

function getHashRoute() {
  if (typeof window === 'undefined') return null;
  const cleaned = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return ALL_PAGES.includes(cleaned) ? cleaned : null;
}

const TAB_LABELS = {
  en: { home: 'Home', scan: 'Scan', history: 'History', clinics: 'Clinics', profile: 'Profile' },
  si: { home: 'මුල් පිටුව', scan: 'පරීක්ෂාව', history: 'වාර්තා', clinics: 'රෝහල්', profile: 'ගිණුම' },
  ta: { home: 'முகப்பு', scan: 'பரிசோதனை', history: 'வரலாறு', clinics: 'மருத்துவமனைகள்', profile: 'சுயவிவரம்' },
};

const HEADER_SUBTITLE = {
  en: 'Clinical AI Dermatology',
  si: 'සායනික AI චර්ම රෝග සේවාව',
  ta: 'மருத்துவ AI தோல் பராமரிப்பு',
};

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || 'en');

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [route, setRoute] = useState(() => {
    const initialHash = getHashRoute();
    const hasSession = Boolean(localStorage.getItem(SESSION_KEY));
    if (hasSession) {
      if (initialHash === 'post_welcome' || initialHash === 'onboarding') return 'post_welcome';
      return initialHash && APP_PAGES.includes(initialHash) ? initialHash : 'home';
    }
    if (initialHash === 'signin') return 'signin';
    if (initialHash === 'signup') return 'signup';
    return 'welcome';
  });

  const [pendingSignup, setPendingSignup] = useState(null);
  const [verifiedPendingUser, setVerifiedPendingUser] = useState(null);
  const [otpState, setOtpState] = useState(null);
  const currentUserRef = useRef(currentUser);
  const pendingSignupRef = useRef(pendingSignup);
  const verifiedPendingUserRef = useRef(verifiedPendingUser);

  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  useEffect(() => {
    pendingSignupRef.current = pendingSignup;
  }, [pendingSignup]);

  useEffect(() => {
    verifiedPendingUserRef.current = verifiedPendingUser;
  }, [verifiedPendingUser]);

  const [historyList, setHistoryList] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [zeroRetention, setZeroRetention] = useState(() => {
    const saved = localStorage.getItem(ZERO_RETENTION_KEY);
    return saved === null ? true : saved === 'true';
  });

  // Active scan state shared between ScanTab, ClinicalChatbot, and Compare Modal
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);

  // Chatbot bottom sheet controlled state
  const [isChatOpen, setIsChatOpen] = useState(false);

  // Video walkthrough modal
  const [showVideoModal, setShowVideoModal] = useState(false);

  // Clinician Second-Opinion Review Drawer states
  const [showClinicianDrawer, setShowClinicianDrawer] = useState(false);
  const [clinicianStatus, setClinicianStatus] = useState('AI Screening Confirmed');
  const [clinicianNotes, setClinicianNotes] = useState('');
  const [clinicianReviewer, setClinicianReviewer] = useState('');
  const [clinicianSaved, setClinicianSaved] = useState(false);

  // Temporal Evolution Comparison Modal states
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [isLoadingCompare, setIsLoadingCompare] = useState(false);
  const [isScoringPrior, setIsScoringPrior] = useState(false);
  const [priorTimeframe, setPriorTimeframe] = useState('1 Month Ago');
  const [priorScoreError, setPriorScoreError] = useState(null);
  const [compareContext, setCompareContext] = useState(null);
  const compareFileInputRef = useRef(null);

  // Offline-first rural queue & connectivity states
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      const saved = localStorage.getItem(OFFLINE_QUEUE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);
  const [syncSuccessCount, setSyncSuccessCount] = useState(0);
  const offlineQueueRef = useRef(offlineQueue);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    offlineQueueRef.current = offlineQueue;
  }, [offlineQueue]);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(ZERO_RETENTION_KEY, String(zeroRetention));
  }, [zeroRetention]);

  // Sync URL hash on initial load & browser Back/Forward navigation
  useEffect(() => {
    const expectedHash = `#/${route}`;
    if (window.location.hash !== expectedHash) {
      window.history.replaceState(null, '', expectedHash);
    }
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getHashRoute();
      const activeUser = currentUserRef.current;
      const activePendingSignup = pendingSignupRef.current;
      const activeVerifiedUser = verifiedPendingUserRef.current;

      if (!activeUser) {
        if (next === 'signin' || next === 'login') setRoute('signin');
        else if (next === 'signup' || next === 'register') setRoute('signup');
        else if (next === 'verify' && activePendingSignup) setRoute('verify');
        else if ((next === 'post_welcome' || next === 'onboarding') && activeVerifiedUser) {
          setRoute('post_welcome');
        } else {
          setRoute('welcome');
        }
      } else if (next === 'post_welcome' || next === 'onboarding') {
        setRoute('post_welcome');
      } else if (next && APP_PAGES.includes(next)) {
        setRoute(next);
      } else {
        setRoute('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (nextRoute) => {
    setRoute(nextRoute);
    const targetHash = `#/${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    const pendingVerified = verifiedPendingUserRef.current || verifiedPendingUser;
    if (pendingVerified) {
      currentUserRef.current = pendingVerified;
      verifiedPendingUserRef.current = null;
      setCurrentUser(pendingVerified);
      localStorage.setItem(SESSION_KEY, JSON.stringify(pendingVerified));
      setVerifiedPendingUser(null);
      navigateTo('home');
      return;
    }
    navigateTo(currentUserRef.current ? 'home' : 'welcome');
  };

  const handleAuthenticated = (user) => {
    currentUserRef.current = user;
    setCurrentUser(user);
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    navigateTo('home');
  };

  const handleOtpSent = ({ pendingUser, otpCode, expiresAt, email }) => {
    pendingSignupRef.current = pendingUser;
    setPendingSignup(pendingUser);
    setOtpState({ otpCode, expiresAt, email });
    navigateTo('verify');
  };

  const handleVerifiedAccount = (verifiedUser) => {
    if (!verifiedUser) return;
    let existingUsers = [];
    try {
      existingUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
      if (!Array.isArray(existingUsers)) existingUsers = [];
    } catch {
      existingUsers = [];
    }
    const filtered = existingUsers.filter(
      (u) => (u.email || '').toLowerCase() !== (verifiedUser.email || '').toLowerCase()
    );
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([verifiedUser, ...filtered]));

    const sessionUser = {
      id: verifiedUser.id || null,
      name: verifiedUser.name,
      full_name: verifiedUser.full_name || verifiedUser.name,
      role: verifiedUser.role || 'Patient',
      district: verifiedUser.district || 'colombo',
      email: verifiedUser.email,
      phone: verifiedUser.phone || null,
      is_verified: true,
    };
    verifiedPendingUserRef.current = sessionUser;
    pendingSignupRef.current = null;
    setVerifiedPendingUser(sessionUser);
    setPendingSignup(null);
    setOtpState(null);
    navigateTo('post_welcome');
  };

  const handleLogout = () => {
    currentUserRef.current = null;
    pendingSignupRef.current = null;
    verifiedPendingUserRef.current = null;
    setCurrentUser(null);
    localStorage.removeItem(SESSION_KEY);
    setPendingSignup(null);
    setVerifiedPendingUser(null);
    setOtpState(null);
    setResult(null);
    setPreview(null);
    setIsChatOpen(false);
    navigateTo('welcome');
  };

  const handleUpdateDistrict = (districtId) => {
    if (!currentUser) return;
    const updated = { ...currentUser, district: districtId };
    setCurrentUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  };

  const persistHistory = (items) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
    } catch {
      // Fallback 1: strip embedded image/heatmap base64 strings if localStorage quota is tight
      const compact = items.map((entry) => ({
        ...entry,
        imagePreview: entry.imagePreview?.startsWith('http') ? entry.imagePreview : null,
        heatmapOverlay: null,
        gradcamImageUrl: entry.gradcamImageUrl?.startsWith('http') ? entry.gradcamImageUrl : null,
        originalImageUrl: entry.originalImageUrl?.startsWith('http') ? entry.originalImageUrl : null,
      }));
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(compact));
      } catch {
        // Fallback 2: keep most recent 12 compact entries
        try {
          localStorage.setItem(HISTORY_KEY, JSON.stringify(compact.slice(0, 12)));
        } catch {
          // ignore storage failure
        }
      }
    }
  };

  const [isRefreshingHistory, setIsRefreshingHistory] = useState(false);

  const handleSaveHistoryEntry = (newEntry) => {
    setHistoryList((prev) => {
      const deduped = prev.filter(
        (item) =>
          (!newEntry.id || item.id !== newEntry.id) &&
          (!newEntry.refId || item.refId !== newEntry.refId)
      );
      const updated = [newEntry, ...deduped].slice(0, 30);
      persistHistory(updated);
      return updated;
    });
  };

  const fetchSupabaseScans = async (userIdOverride = null) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

    const fallbackUser = userIdOverride
      ? { id: userIdOverride }
      : currentUserRef.current;
    const isStaff = /Doctor|Nurse|Healthcare Worker|PHM|Dermatologist/i.test(
      currentUserRef.current?.role || ''
    );
    const targetUserId = await resolveActiveSupabaseUserId(fallbackUser);
    if (!targetUserId && !(isSupabaseConfigured && supabase && isStaff)) return;

    setIsRefreshingHistory(true);
    try {
      const userEmail = currentUserRef.current?.email || 'guest';
      let normalizedRemote = null;

      if (isSupabaseConfigured && supabase) {
        const { rows } = await fetchUserScansFromSupabase(
          targetUserId ? { id: targetUserId } : fallbackUser,
          { includeAll: isStaff }
        );
        if (Array.isArray(rows)) {
          normalizedRemote = rows.map((row) => normalizeSupabaseScanRow(row, userEmail));
        }
      }

      if (normalizedRemote === null && targetUserId) {
        const res = await fetch(`${API_BASE_URL}/scans/${encodeURIComponent(targetUserId)}`);
        if (!res.ok) {
          console.error('[Healora] Backend /scans fetch failed:', res.status, res.statusText);
          return;
        }
        const data = await res.json();
        const remoteScans = Array.isArray(data?.scans) ? data.scans : [];
        normalizedRemote = remoteScans.map((s) => ({
          ...s,
          scanId: s.id,
          userEmail,
        }));
      }

      if (!Array.isArray(normalizedRemote)) {
        return;
      }

      setHistoryList((prev) => {
        const remoteKeys = new Set(
          normalizedRemote.flatMap((s) => [s.id, s.refId, s.scan_code].filter(Boolean))
        );
        const localOnly = prev.filter(
          (item) =>
            !remoteKeys.has(item.id) &&
            !remoteKeys.has(item.scanId) &&
            !remoteKeys.has(item.refId)
        );
        const merged = [...normalizedRemote, ...localOnly].slice(0, 40);
        persistHistory(merged);
        return merged;
      });
    } catch (err) {
      console.error('[Healora] Scan history sync error:', err?.message || err);
    } finally {
      setIsRefreshingHistory(false);
    }
  };

  const handleDeleteHistoryEntry = async (entry) => {
    if (!entry) return;
    const targetScanId = entry.scanId || entry.id || entry.refId;

    setHistoryList((prev) => {
      const remaining = prev.filter(
        (item) =>
          item.id !== entry.id &&
          (!entry.refId || item.refId !== entry.refId)
      );
      persistHistory(remaining);
      return remaining;
    });

    if (
      targetScanId &&
      (entry.scanId || isValidUuid(targetScanId)) &&
      (typeof navigator === 'undefined' || navigator.onLine)
    ) {
      if (isSupabaseConfigured && supabase && isValidUuid(targetScanId)) {
        await deleteScanFromSupabase(targetScanId);
      }
      try {
        const delRes = await fetch(`${API_BASE_URL}/scans/${encodeURIComponent(targetScanId)}`, {
          method: 'DELETE',
        });
        if (!delRes.ok) {
          console.error('[Healora] Backend /scans delete failed:', delRes.status, delRes.statusText);
        }
      } catch (err) {
        console.error('[Healora] Backend /scans delete error:', err?.message || err);
      }
    }
  };

  useEffect(() => {
    if (!isOnline) return undefined;
    const activeIdentifier = currentUser?.id || currentUser?.email || null;
    if (activeIdentifier || isSupabaseConfigured) {
      const timer = setTimeout(() => {
        fetchSupabaseScans(activeIdentifier);
      }, 0);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [currentUser?.id, currentUser?.email, isOnline]);

  const persistOfflineQueue = (items) => {
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
      return true;
    } catch {
      return false;
    }
  };

  const handleQueueOfflineScan = (queuedItem) => {
    setOfflineQueue((prev) => {
      const updated = [queuedItem, ...prev].slice(0, 15);
      persistOfflineQueue(updated);
      return updated;
    });
  };

  const handleRemoveQueuedScan = (queueId) => {
    setOfflineQueue((prev) => {
      const updated = prev.filter((item) => item.queueId !== queueId);
      persistOfflineQueue(updated);
      return updated;
    });
  };

  const handleClearOfflineQueue = () => {
    setOfflineQueue([]);
    try {
      localStorage.removeItem(OFFLINE_QUEUE_KEY);
    } catch {
      // ignore storage failure
    }
  };

  const syncOfflineQueue = async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) return;
    const pending = offlineQueueRef.current.filter((item) => !item.syncError);
    if (isSyncingRef.current || pending.length === 0) return;

    isSyncingRef.current = true;
    setIsSyncingQueue(true);
    let syncedCount = 0;

    try {
      for (const item of pending) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) break;

        const imageFile = dataUrlToFile(item.imageDataUrl, `offline_${item.queueId}.jpg`);
        if (!imageFile) {
          handleRemoveQueuedScan(item.queueId);
          continue;
        }

        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('age', item.age ?? 45);
        formData.append('sex', item.sex || 'unknown');
        formData.append('localization', item.loc || 'unknown');
        formData.append('is_evolving', String(Boolean(item.isEvolving)));
        formData.append('is_bleeding', String(Boolean(item.isBleeding)));
        formData.append('is_itchy', String(Boolean(item.isItchy)));
        formData.append('duration', item.duration || 'Less than 1 month');
        formData.append('force_scan', String(Boolean(item.forceScan)));
        const activeUid =
          item.userId || currentUserRef.current?.id || currentUserRef.current?.email;
        if (activeUid) {
          formData.append('user_id', activeUid);
        }

        try {
          const res = await fetch(`${API_BASE_URL}/predict`, {
            method: 'POST',
            body: formData,
          });

          let data = null;
          try {
            data = await res.json();
          } catch {
            data = null;
          }

          if (!res.ok) {
            if (res.status === 400) {
              const detail = data?.detail || data?.error || 'Image validation failed during sync.';
              setOfflineQueue((prev) => {
                const updated = prev.map((entry) =>
                  entry.queueId === item.queueId ? { ...entry, syncError: detail } : entry
                );
                persistOfflineQueue(updated);
                return updated;
              });
              continue;
            }
            // Server 5xx error: keep in queue and retry on next sync
            break;
          }

          const now = new Date();
          const scanTimestamp = now.toLocaleString();
          const uniqueRefId = `HLR-${Date.now().toString(36).toUpperCase()}-${Math.floor(
            1000 + Math.random() * 9000
          )}`;
          const persistentThumb = await createThumbnailDataUrl(item.imageDataUrl, 180);
          let supabaseRecord = null;
          try {
            const supaRes = await saveScanToSupabase({
              user: item.userId ? { id: item.userId } : currentUserRef.current,
              predictionData: data,
              scanCode: data?.scan_code || uniqueRefId,
              originalImageUrl: data?.original_image_url || persistentThumb || null,
              age: item.age ?? 45,
              sex: item.sex || 'unknown',
              loc: item.loc || 'unknown',
              duration: item.duration || 'Less than 1 month',
              isEvolving: Boolean(item.isEvolving),
              isBleeding: Boolean(item.isBleeding),
              isItchy: Boolean(item.isItchy),
            });
            supabaseRecord = supaRes?.saved ? supaRes.record : null;
          } catch {
            supabaseRecord = null;
          }
          const resolvedScanId = supabaseRecord?.id || data?.scan_id || null;

          const newEntry = {
            id: resolvedScanId || uniqueRefId,
            scanId: resolvedScanId,
            userId: supabaseRecord?.user_id || currentUserRef.current?.id || null,
            refId: data?.scan_code || uniqueRefId,
            scan_code: data?.scan_code || uniqueRefId,
            date: item.date || now.toLocaleDateString('en-CA'),
            formattedTimestamp: item.formattedTimestamp || scanTimestamp,
            timestamp: Date.now(),
            createdAt: supabaseRecord?.created_at || now.toISOString(),
            age: item.age ?? 45,
            sex: item.sex || 'unknown',
            loc: item.loc || 'unknown',
            duration: item.duration || 'Less than 1 month',
            symptoms: {
              isEvolving: Boolean(item.isEvolving),
              isBleeding: Boolean(item.isBleeding),
              isItchy: Boolean(item.isItchy),
            },
            userEmail: item.userEmail || 'guest',
            diagnosis: data.prediction.diagnosis,
            code: data.prediction.code,
            confidence: data.prediction.confidence,
            risk: data.prediction.risk_level,
            symptomEscalated: Boolean(data.prediction.symptom_escalated),
            clinicalRedFlags: data.clinical_red_flags || [],
            classProbabilities: data.class_probabilities || [],
            clinicalNotes: supabaseRecord?.clinical_notes || '',
            originalImageUrl: data?.original_image_url || null,
            gradcamImageUrl: supabaseRecord?.gradcam_image || data?.gradcam_image_url || null,
            imagePreview: data?.original_image_url || persistentThumb || item.imageDataUrl,
            heatmapOverlay: supabaseRecord?.gradcam_image || data?.gradcam_image_url || data?.heatmap_overlay || null,
            syncedFromOffline: true,
          };

          handleSaveHistoryEntry(newEntry);
          handleRemoveQueuedScan(item.queueId);
          syncedCount += 1;
        } catch {
          // Network/backend unreachable: keep queued and stop until next online event
          break;
        }
      }
    } finally {
      isSyncingRef.current = false;
      setIsSyncingQueue(false);
      if (syncedCount > 0) {
        setSyncSuccessCount(syncedCount);
      }
    }
  };

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      syncOfflineQueue();
    };
    const onOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const initialSyncTimer = setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine && offlineQueueRef.current.length > 0) {
        syncOfflineQueue();
      }
    }, 300);

    return () => {
      clearTimeout(initialSyncTimer);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    if (!syncSuccessCount) return;
    const timer = setTimeout(() => setSyncSuccessCount(0), 5000);
    return () => clearTimeout(timer);
  }, [syncSuccessCount]);

  const handleClearHistory = () => {
    const isStaff = /Doctor|Nurse|Healthcare Worker|PHM|Dermatologist/i.test(currentUser?.role || '');
    if (isStaff) {
      setHistoryList([]);
      localStorage.removeItem(HISTORY_KEY);
      return;
    }
    setHistoryList((prev) => {
      const remaining = prev.filter((item) => item.userEmail !== currentUser?.email);
      persistHistory(remaining);
      return remaining;
    });
  };

  const isHealthcareWorker = /Doctor|Nurse|Healthcare Worker|PHM|Dermatologist/i.test(
    currentUser?.role || ''
  );
  const visibleHistory = !currentUser
    ? []
    : isHealthcareWorker
      ? historyList
      : historyList.filter(
          (entry) => entry.userEmail === currentUser.email || !entry.userEmail
        );

  const getSiteLabel = (siteId) => {
    const found = LOCALIZATIONS.find((locItem) => locItem.id === siteId);
    if (!found) return siteId || 'Not specified';
    return found[lang] || found.en || siteId;
  };

  const getTierBadgeClass = (tier) => {
    if (tier === 'High Risk') return 'bg-rose-50 text-rose-800 border-rose-200';
    if (tier === 'Moderate Risk') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (tier === 'Low Risk') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const buildSymptomProgressionText = (priorScan, currentScan) => {
    const currFlags = currentScan?.symptoms || {};
    const prevFlags = priorScan?.symptoms || {};

    if (!priorScan) {
      return 'Upload or select a prior lesion photo on the left to evaluate ABCDE progression.';
    }

    const checks = [
      { key: 'isEvolving', label: "Evolution (ABCDE 'E')" },
      { key: 'isBleeding', label: 'Bleeding / Oozing' },
      { key: 'isItchy', label: 'Itching / Tenderness' },
    ];

    const newlyReported = [];
    const persistent = [];
    const resolved = [];

    for (const chk of checks) {
      const had = Boolean(prevFlags[chk.key]);
      const has = Boolean(currFlags[chk.key]);
      if (!had && has) newlyReported.push(chk.label);
      else if (had && has) persistent.push(chk.label);
      else if (had && !has) resolved.push(chk.label);
    }

    const parts = [];
    if (newlyReported.length > 0) parts.push(`New: ${newlyReported.join(', ')}`);
    if (persistent.length > 0) parts.push(`Persistent: ${persistent.join(', ')}`);
    if (resolved.length > 0) parts.push(`Resolved: ${resolved.join(', ')}`);

    return parts.length > 0
      ? parts.join(' | ')
      : 'No ABCDE symptom progression or red-flag changes reported across compared visits.';
  };

  const buildTemporalDeltaSummary = (priorScan, currentScan) => {
    const currentRisk =
      typeof currentScan?.riskScore === 'number'
        ? currentScan.riskScore
        : computeScanRiskScore(currentScan);
    const currentTier = computeConsistentRiskTier(currentRisk);

    if (!priorScan) {
      return null;
    }

    const priorRisk =
      typeof priorScan.riskScore === 'number'
        ? priorScan.riskScore
        : computeScanRiskScore(priorScan);
    const priorTier = computeConsistentRiskTier(priorRisk);

    let riskDeltaLabel = 'Awaiting prior diagnostic risk score...';
    let riskDeltaTone = 'text-slate-300';
    let directionBadge = 'Pending';
    let directionBadgeClass = 'bg-slate-700 text-slate-200 border-slate-600';

    if (priorRisk !== null && currentRisk !== null) {
      const diff = Number((currentRisk - priorRisk).toFixed(1));
      if (diff === 0) {
        const isSameClass =
          String(priorScan.code || '').toLowerCase() ===
          String(currentScan?.code || '').toLowerCase();
        riskDeltaLabel = isSameClass
          ? '0.0% Change — Identical Image / No Progression Detected'
          : '0.0% Change — No Change Detected';
        riskDeltaTone = 'text-slate-200';
        directionBadge = 'No Change Detected';
        directionBadgeClass = 'bg-slate-700 text-slate-100 border-slate-500';
      } else if (diff > 0) {
        riskDeltaLabel = `+${diff.toFixed(1)}% Risk Score Change — Elevated Progression Risk`;
        riskDeltaTone = 'text-rose-400';
        directionBadge = 'Elevated Progression Risk';
        directionBadgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      } else {
        riskDeltaLabel = `${diff.toFixed(1)}% Risk Score Change — Reduced Risk`;
        riskDeltaTone = 'text-emerald-400';
        directionBadge = 'Reduced Risk';
        directionBadgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      }
    }

    return {
      riskDeltaLabel,
      riskDeltaTone,
      directionBadge,
      directionBadgeClass,
      riskTierSummary: `${priorTier} → ${currentTier}`,
      symptomSummary: buildSymptomProgressionText(priorScan, currentScan),
    };
  };

  const openEvolutionVisualizer = async (compareInput) => {
    if (!result?.prediction) return;

    const inputObj =
      compareInput && typeof compareInput === 'object'
        ? compareInput
        : { rawImageUrl: compareInput };

    const safeRawPreview = getRawScanImageUrl({
      rawImageUrl: inputObj.rawImageUrl || preview,
      heatmapOverlay: result.heatmap_overlay,
    });

    const currentScan = {
      id: inputObj.scanId || result.scan_id || null,
      scanCode: inputObj.scanCode || result.scan_code || null,
      date: inputObj.date || new Date().toLocaleDateString('en-CA'),
      age: inputObj.age ?? 48,
      sex: inputObj.sex || 'unknown',
      loc: inputObj.loc || 'unknown',
      duration: inputObj.duration || 'Less than 1 month',
      diagnosis: inputObj.diagnosis || result.prediction.diagnosis,
      code: inputObj.code || result.prediction.code,
      confidence: Number(
        parseFloat(inputObj.confidence ?? result.prediction.confidence ?? 0).toFixed(1)
      ),
      classProbabilities: inputObj.classProbabilities || result.class_probabilities || [],
      symptoms: inputObj.symptoms || { isEvolving: false, isBleeding: false, isItchy: false },
      clinicalRedFlags: inputObj.clinicalRedFlags || result.clinical_red_flags || [],
      rawImageUrl: safeRawPreview,
    };
    currentScan.riskScore = computeScanRiskScore(currentScan);
    currentScan.riskTier = computeConsistentRiskTier(currentScan.riskScore);
    currentScan.risk = currentScan.riskTier;

    setPriorScoreError(null);
    setIsScoringPrior(false);
    // Start cleanly with NO auto-loaded historical scan; let user explicitly upload or select one
    setCompareContext({
      priors: [],
      selectedPriorId: null,
      uploadedPrior: null,
      currentScan,
    });
    setShowCompareModal(true);
    setIsLoadingCompare(true);

    try {
      const { priors: supaPriors, error: fetchError } = await fetchPriorScansForComparison({
        fallbackUser: currentUser,
        currentScanId: currentScan.id,
        currentScanCode: currentScan.scanCode,
        anatomicalSite: currentScan.loc,
        includeAll: isHealthcareWorker,
      });

      let resolvedPriors = supaPriors || [];

      if ((!isSupabaseConfigured || fetchError) && resolvedPriors.length === 0) {
        const normalizedSite = String(currentScan.loc || '').trim().toLowerCase();
        resolvedPriors = visibleHistory
          .filter((entry) => {
            if (currentScan.id && String(entry.id || entry.scanId || '') === String(currentScan.id)) {
              return false;
            }
            if (
              currentScan.scanCode &&
              String(entry.scan_code || entry.refId || '') === String(currentScan.scanCode)
            ) {
              return false;
            }
            if (
              normalizedSite &&
              normalizedSite !== 'unknown' &&
              entry.loc &&
              String(entry.loc).trim().toLowerCase() !== 'unknown' &&
              String(entry.loc).trim().toLowerCase() !== normalizedSite
            ) {
              return false;
            }
            return Boolean(getRawScanImageUrl(entry));
          })
          .map((entry) => {
            const score = computeScanRiskScore(entry);
            return {
              ...entry,
              rawImageUrl: getRawScanImageUrl(entry),
              riskScore: score,
              riskTier: computeConsistentRiskTier(score),
            };
          });
      }

      const validRawPriors = resolvedPriors
        .filter((item) => Boolean(item.rawImageUrl))
        .map((item) => {
          const score =
            typeof item.riskScore === 'number' ? item.riskScore : computeScanRiskScore(item);
          return {
            ...item,
            riskScore: score,
            riskTier: computeConsistentRiskTier(score),
          };
        });

      setCompareContext((prev) =>
        prev
          ? {
              ...prev,
              priors: validRawPriors,
            }
          : prev
      );
    } finally {
      setIsLoadingCompare(false);
    }
  };

  const analyzeUploadedPriorFile = async (selectedFile) => {
    if (!selectedFile || !compareContext?.currentScan) return;
    if (selectedFile.type && !selectedFile.type.startsWith('image/')) {
      setPriorScoreError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    const currentScan = compareContext.currentScan;
    const localUrl = URL.createObjectURL(selectedFile);
    setPriorScoreError(null);
    setIsScoringPrior(true);

    // Show uploaded raw preview immediately while /predict runs
    setCompareContext((prev) =>
      prev
        ? {
            ...prev,
            selectedPriorId: null,
            uploadedPrior: {
              isUploadedPrior: true,
              rawImageUrl: localUrl,
              fileName: selectedFile.name,
              date: priorTimeframe,
              diagnosis: 'Scoring prior photo...',
              code: currentScan.code,
              confidence: null,
              classProbabilities: [],
              riskScore: null,
              riskTier: 'Unknown',
              symptoms: currentScan.symptoms,
            },
          }
        : prev
    );

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('age', currentScan.age ?? 48);
    formData.append('sex', currentScan.sex || 'unknown');
    formData.append('localization', currentScan.loc || 'unknown');
    formData.append('is_evolving', String(Boolean(currentScan.symptoms?.isEvolving)));
    formData.append('is_bleeding', String(Boolean(currentScan.symptoms?.isBleeding)));
    formData.append('is_itchy', String(Boolean(currentScan.symptoms?.isItchy)));
    formData.append('duration', currentScan.duration || 'Less than 1 month');
    formData.append('force_scan', 'true');

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 45000) : null;
    let serverResponded = false;
    let gatewayUnavailable = false;

    try {
      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        body: formData,
        signal: controller?.signal,
      });
      serverResponded = true;

      if (res.status === 502 || res.status === 503 || res.status === 504) {
        gatewayUnavailable = true;
        throw new Error(`Cloud AI server temporarily unavailable (HTTP ${res.status}).`);
      }

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.prediction) {
        throw new Error(data?.detail || data?.error || 'Failed to score prior image via /predict.');
      }

      const classProbabilities = data.class_probabilities || [];
      const riskScore = computeScanRiskScore({
        ...data.prediction,
        classProbabilities,
      });
      const riskTier = computeConsistentRiskTier(riskScore);

      setCompareContext((prev) =>
        prev
          ? {
              ...prev,
              selectedPriorId: null,
              uploadedPrior: {
                isUploadedPrior: true,
                rawImageUrl: localUrl,
                fileName: selectedFile.name,
                date: priorTimeframe,
                diagnosis: data.prediction.diagnosis,
                code: data.prediction.code,
                confidence: Number(parseFloat(data.prediction.confidence ?? 0).toFixed(1)),
                classProbabilities,
                riskScore,
                riskTier,
                risk: riskTier,
                symptoms: currentScan.symptoms,
              },
            }
          : prev
      );
    } catch (err) {
      if (!serverResponded || gatewayUnavailable || err?.name === 'AbortError') {
        const fallback = buildLocalClinicalFallback({
          age: currentScan.age ?? 48,
          loc: currentScan.loc || 'unknown',
          isEvolving: Boolean(currentScan.symptoms?.isEvolving),
          isBleeding: Boolean(currentScan.symptoms?.isBleeding),
          isItchy: Boolean(currentScan.symptoms?.isItchy),
          duration: currentScan.duration || 'Less than 1 month',
          heatmapOverlay: null,
        });
        const classProbabilities = fallback.class_probabilities || [];
        const riskScore = computeScanRiskScore({
          ...fallback.prediction,
          classProbabilities,
        });
        const riskTier = computeConsistentRiskTier(riskScore);
        setPriorScoreError('Cloud AI server unreachable — scored with local baseline model.');
        setCompareContext((prev) =>
          prev
            ? {
                ...prev,
                selectedPriorId: null,
                uploadedPrior: {
                  isUploadedPrior: true,
                  rawImageUrl: localUrl,
                  fileName: selectedFile.name,
                  date: priorTimeframe,
                  diagnosis: fallback.prediction.diagnosis,
                  code: fallback.prediction.code,
                  confidence: Number(parseFloat(fallback.prediction.confidence ?? 0).toFixed(1)),
                  classProbabilities,
                  riskScore,
                  riskTier,
                  risk: riskTier,
                  symptoms: currentScan.symptoms,
                },
              }
            : prev
        );
      } else {
        setPriorScoreError(err?.message || 'Unable to score uploaded prior photo.');
      }
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      setIsScoringPrior(false);
    }
  };

  const handleCustomCompareUpload = (e) => {
    const selected = e.target.files?.[0];
    if (selected) {
      analyzeUploadedPriorFile(selected);
    }
    e.target.value = '';
  };

  const handleSelectPriorScan = (e) => {
    const val = e.target.value;
    setPriorScoreError(null);
    if (!val) {
      setCompareContext((prev) =>
        prev ? { ...prev, selectedPriorId: null, uploadedPrior: null } : prev
      );
      return;
    }
    setCompareContext((prev) =>
      prev
        ? {
            ...prev,
            selectedPriorId: val,
            uploadedPrior: null,
          }
        : prev
    );
  };

  const handleResetPriorUpload = () => {
    setPriorScoreError(null);
    setCompareContext((prev) =>
      prev ? { ...prev, selectedPriorId: null, uploadedPrior: null } : prev
    );
  };

  const modalLabels = modalT[lang] || modalT.en;
  const tabLabels = TAB_LABELS[lang] || TAB_LABELS.en;
  const latestRiskLevel = visibleHistory[0]?.risk || result?.prediction?.risk_level || '';

  const navTabs = [
    { id: 'home', label: tabLabels.home, icon: Home },
    { id: 'scan', label: tabLabels.scan, icon: Scan },
    { id: 'history', label: tabLabels.history, icon: History },
    { id: 'clinics', label: tabLabels.clinics, icon: MapPin },
    { id: 'profile', label: tabLabels.profile, icon: User },
  ];

  const isAuthenticatedApp = Boolean(currentUser) && APP_PAGES.includes(route);
  const showPostWelcome = route === 'post_welcome' || route === 'onboarding';

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 relative flex flex-col overflow-x-hidden">
        {/* Screen 4: Post-Verification "Welcome to Healora PRO" Intro Screen */}
        {showPostWelcome && (
          <PostVerifyWelcome
            lang={lang}
            onChangeLang={setLang}
            onComplete={handleOnboardingComplete}
          />
        )}

        {/* Unauthenticated 4-Step Onboarding & Auth State Machine */}
        {!isAuthenticatedApp && !showPostWelcome && (
          route === 'signin' || route === 'login' ? (
            <LoginPage
              lang={lang}
              onChangeLang={setLang}
              onBack={() => navigateTo('welcome')}
              onAuthenticated={handleAuthenticated}
              onGoToRegister={() => navigateTo('signup')}
              onOpenVideo={() => setShowVideoModal(true)}
            />
          ) : route === 'signup' || route === 'register' ? (
            <SignUpScreen
              lang={lang}
              onChangeLang={setLang}
              initialValues={pendingSignup}
              onBack={() => navigateTo('welcome')}
              onOtpSent={handleOtpSent}
            />
          ) : route === 'verify' && pendingSignup ? (
            <VerifyScreen
              lang={lang}
              onChangeLang={setLang}
              pendingUser={pendingSignup}
              otpState={otpState}
              onUpdateOtpState={setOtpState}
              onEditContact={() => navigateTo('signup')}
              onVerified={handleVerifiedAccount}
              onSignOut={() => {
                setPendingSignup(null);
                setOtpState(null);
                navigateTo('welcome');
              }}
            />
          ) : (
            <WelcomeScreen
              lang={lang}
              onChangeLang={setLang}
              onGetStarted={() => navigateTo('signup')}
              onSignIn={() => navigateTo('signin')}
              onOpenVideo={() => setShowVideoModal(true)}
            />
          )
        )}

        {isAuthenticatedApp && (
          <>
            {/* Adaptive Sticky Header: Mobile Compact Top Bar + Desktop Full Navigation Bar */}
            <header className="no-print sticky top-0 z-30 bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white shadow-md border-b border-blue-700/40">
              {/* Mobile Top Bar (< 768px) */}
              <div className="flex md:hidden items-center justify-between gap-2 px-3.5 py-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="relative flex-shrink-0">
                    <img
                      src={LOGO_URL}
                      alt="Healora PRO"
                      className="w-9 h-9 rounded-xl object-cover ring-2 ring-white/25"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-blue-900" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-black tracking-tight">Healora</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/15 border border-white/25 font-bold text-cyan-200">
                        PRO
                      </span>
                    </div>
                    <p className="text-[9.5px] text-blue-200 font-medium truncate max-w-[125px]">
                      {HEADER_SUBTITLE[lang] || HEADER_SUBTITLE.en}
                    </p>
                  </div>
                </div>

                {/* Prominent Mobile Trilingual Switcher */}
                <div className="flex items-center gap-1 bg-white/10 border border-white/20 rounded-xl p-1 flex-shrink-0">
                  {[
                    { code: 'en', label: 'EN' },
                    { code: 'si', label: 'සිංහල' },
                    { code: 'ta', label: 'தமிழ்' },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setLang(item.code)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                        lang === item.code
                          ? 'bg-white text-blue-900 shadow-sm font-bold'
                          : 'text-blue-100 hover:bg-white/15'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Desktop Top Navigation Bar (>= 768px) */}
              <div className="hidden md:flex items-center justify-between gap-4 max-w-7xl mx-auto px-6 py-3 w-full">
                {/* Left: Logo */}
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="flex items-center gap-3 min-w-0 text-left cursor-pointer group flex-shrink-0"
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={LOGO_URL}
                      alt="Healora PRO"
                      className="w-10 h-10 rounded-xl object-cover ring-2 ring-white/25 group-hover:ring-cyan-300 transition"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-blue-900" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg font-black tracking-tight text-white">Healora</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/15 border border-white/25 font-bold text-cyan-200">
                        PRO
                      </span>
                    </div>
                    <p className="text-[10px] text-blue-200 font-medium tracking-wide truncate">
                      {HEADER_SUBTITLE[lang] || HEADER_SUBTITLE.en}
                    </p>
                  </div>
                </button>

                {/* Center: Horizontal Navigation Tabs */}
                <nav
                  aria-label="Primary Desktop Navigation"
                  className="flex items-center gap-1 bg-white/10 border border-white/15 rounded-2xl p-1"
                >
                  {navTabs.map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = route === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => navigateTo(tab.id)}
                        className={`flex items-center gap-1.5 px-3 lg:px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-white text-blue-900 shadow-sm'
                            : 'text-blue-100 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <TabIcon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : ''}`} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Right: Prominent English / සිංහල / தமிழ் Switcher + User/Logout Pill */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-1 bg-white/10 border border-white/20 rounded-xl p-1">
                    <Globe className="w-4 h-4 text-blue-200 ml-1.5 hidden xl:block" />
                    {[
                      { code: 'en', label: 'English' },
                      { code: 'si', label: 'සිංහල' },
                      { code: 'ta', label: 'தமிழ்' },
                    ].map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLang(item.code)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                          lang === item.code
                            ? 'bg-white text-blue-900 shadow-md font-bold'
                            : 'text-blue-100 hover:text-white hover:bg-white/15'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-2xl pl-3 pr-1.5 py-1">
                    <button
                      type="button"
                      onClick={() => navigateTo('profile')}
                      className="flex flex-col text-left cursor-pointer hover:opacity-90"
                    >
                      <span className="text-xs font-bold text-white leading-tight max-w-[130px] truncate">
                        {currentUser?.name || 'User'}
                      </span>
                      <span className="text-[10px] text-cyan-200 font-semibold leading-tight max-w-[130px] truncate">
                        {getLocalizedRole(currentUser?.role, lang)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      title={lang === 'si' ? 'ඉවත් වන්න' : lang === 'ta' ? 'வெளியேறு' : 'Log Out'}
                      aria-label={lang === 'si' ? 'ඉවත් වන්න' : lang === 'ta' ? 'வெளியேறு' : 'Log Out'}
                      className="p-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-100 hover:text-white border border-rose-400/30 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* Main Content Area: full-bleed mobile w/ pb-20, max-w-7xl desktop executive layout */}
            <main className="flex-1 w-full pb-20 md:pb-12 md:max-w-7xl md:mx-auto md:px-6 md:py-6">
              {/* Subtle Offline-First Connectivity Status Pill (only shown when offline or syncing) */}
              {(!isOnline || isSyncingQueue || syncSuccessCount > 0) && (() => {
                const offlineCopy = OFFLINE_STATUS_COPY[lang] || OFFLINE_STATUS_COPY.en;
                return (
                  <div className="px-4 pt-3 md:px-0 md:pt-0 md:mb-4 flex justify-center md:justify-start">
                    {!isOnline ? (
                      <div
                        role="status"
                        aria-live="polite"
                        className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold shadow-2xs"
                      >
                        <WifiOff className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                        <span>{offlineCopy.offlinePill}</span>
                        {offlineQueue.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-950 text-[10px] font-bold">
                            {offlineQueue.length} {offlineCopy.queuedSuffix}
                          </span>
                        )}
                      </div>
                    ) : isSyncingQueue ? (
                      <div
                        role="status"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold shadow-2xs"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin flex-shrink-0" />
                        <span>{offlineCopy.syncingPill}</span>
                      </div>
                    ) : (
                      <div
                        role="status"
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold shadow-2xs"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        <span>{offlineCopy.syncedPill(syncSuccessCount)}</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {route === 'home' && (
                <HomeTab
                  lang={lang}
                  currentUser={currentUser}
                  userScans={visibleHistory}
                  onNavigateTab={navigateTo}
                  onOpenChat={() => setIsChatOpen(true)}
                />
              )}

              {route === 'scan' && (
                <ScanTab
                  lang={lang}
                  currentUser={currentUser}
                  result={result}
                  setResult={setResult}
                  preview={preview}
                  setPreview={setPreview}
                  onSaveHistoryEntry={handleSaveHistoryEntry}
                  onOpenCompare={openEvolutionVisualizer}
                  onOpenClinicianDrawer={() => setShowClinicianDrawer(true)}
                  onClinicianAuditDecision={({ statusText, reviewer }) => {
                    if (statusText) setClinicianStatus(statusText);
                    if (reviewer) setClinicianReviewer(reviewer);
                    setClinicianSaved(true);
                  }}
                  clinicianSaved={clinicianSaved}
                  clinicianStatus={clinicianStatus}
                  clinicianNotes={clinicianNotes}
                  clinicianReviewer={clinicianReviewer}
                  isOnline={isOnline}
                  offlineQueue={offlineQueue}
                  isSyncingQueue={isSyncingQueue}
                  onQueueOfflineScan={handleQueueOfflineScan}
                  onRemoveQueuedScan={handleRemoveQueuedScan}
                  onClearOfflineQueue={handleClearOfflineQueue}
                  onSyncOfflineQueue={syncOfflineQueue}
                />
              )}

              {route === 'history' && (
                <HistoryTab
                  lang={lang}
                  currentUser={currentUser}
                  scans={visibleHistory}
                  offlineQueue={offlineQueue}
                  isRefreshing={isRefreshingHistory}
                  onRefreshHistory={() => fetchSupabaseScans(currentUser?.id)}
                  onDeleteEntry={handleDeleteHistoryEntry}
                  onClearHistory={handleClearHistory}
                  onStartScan={() => navigateTo('scan')}
                />
              )}

              {route === 'clinics' && (
                <ClinicsTab
                  lang={lang}
                  userDistrict={currentUser?.district || 'colombo'}
                  latestRiskLevel={latestRiskLevel}
                />
              )}

              {route === 'profile' && (
                <ProfileTab
                  lang={lang}
                  onChangeLang={setLang}
                  currentUser={currentUser}
                  onUpdateDistrict={handleUpdateDistrict}
                  zeroRetention={zeroRetention}
                  onToggleZeroRetention={setZeroRetention}
                  onOpenVideo={() => setShowVideoModal(true)}
                  onReplayOnboarding={() => navigateTo('post_welcome')}
                  onLogout={handleLogout}
                />
              )}
            </main>

            {/* Floating / Bottom Sheet Clinical AI Chatbot */}
            <ClinicalChatbot
              lang={lang}
              scanResult={result}
              onOpenVideo={() => setShowVideoModal(true)}
              isOpen={isChatOpen}
              onOpenChange={setIsChatOpen}
            />

            {/* Fixed Bottom Navigation Bar (Mobile < 768px only) */}
            <nav
              aria-label="Primary Mobile Navigation"
              className="md:hidden no-print fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 py-1.5 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
            >
              <div className="grid grid-cols-5 gap-1">
                {navTabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const isActive = route === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => navigateTo(tab.id)}
                      className={`min-h-[52px] rounded-2xl flex flex-col items-center justify-center gap-0.5 px-1 transition cursor-pointer ${
                        isActive
                          ? 'text-blue-700 bg-blue-50/90'
                          : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/70'
                      }`}
                    >
                      <TabIcon
                        className={`w-5 h-5 transition-transform ${
                          isActive ? 'scale-110 text-blue-600' : ''
                        }`}
                      />
                      <span
                        className={`text-[9.5px] sm:text-[10px] leading-tight truncate max-w-full ${
                          isActive ? 'font-extrabold text-blue-700' : 'font-semibold'
                        }`}
                      >
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </>
        )}

        {/* Demo Walkthrough Video Modal */}
        {showVideoModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-700">
              <div className="flex items-center justify-between p-4 border-b border-slate-800">
                <div className="flex items-center gap-2 text-white font-bold text-xs">
                  <Play className="w-4 h-4 fill-red-500 text-red-500" />
                  <span>Healora PRO Walkthrough</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="relative w-full pb-[56.25%] bg-black">
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src={DEMO_VIDEO_EMBED_URL}
                  title="Healora PRO Demo Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="p-3 bg-slate-900 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clinician Second-Opinion Review Sheet / Side Drawer */}
        {showClinicianDrawer && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end md:flex-row md:justify-end">
            <div
              className="absolute inset-0 bg-slate-900/55 backdrop-blur-xs"
              onClick={() => setShowClinicianDrawer(false)}
            />
            <div className="relative w-full md:max-w-md max-h-[88vh] md:max-h-full md:h-full bg-white rounded-t-3xl md:rounded-none shadow-2xl border-t md:border-t-0 md:border-l border-slate-200 flex flex-col overflow-hidden">
              <div className="p-4 bg-blue-900 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-emerald-300" />
                    Clinician Second-Opinion
                  </h3>
                  <p className="text-[11px] text-blue-200 mt-0.5">
                    Append verification & notes to Referral PDF
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowClinicianDrawer(false)}
                  className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setClinicianSaved(true);
                  setShowClinicianDrawer(false);
                }}
                className="flex-1 overflow-y-auto p-4 space-y-4"
              >
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Reviewing Physician / Dermatologist
                  </label>
                  <input
                    type="text"
                    value={clinicianReviewer}
                    onChange={(e) => setClinicianReviewer(e.target.value)}
                    placeholder={currentUser?.name || 'Dr. Nuwan Perera (MD)'}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    Confirmation / Override Status
                  </label>
                  {[
                    'AI Screening Confirmed',
                    'Benign — Routine Follow-up',
                    'Biopsy Recommended',
                  ].map((option) => (
                    <label
                      key={option}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        clinicianStatus === option
                          ? 'bg-blue-50 border-blue-400 text-blue-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="radio"
                        name="clinicianStatus"
                        value={option}
                        checked={clinicianStatus === option}
                        onChange={(e) => setClinicianStatus(e.target.value)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    Clinical & Dermoscopic Notes
                  </label>
                  <textarea
                    rows={4}
                    value={clinicianNotes}
                    onChange={(e) => setClinicianNotes(e.target.value)}
                    placeholder="Enter pigment network observations or biopsy instructions..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setClinicianSaved(false);
                      setClinicianNotes('');
                      setClinicianStatus('AI Screening Confirmed');
                      setShowClinicianDrawer(false);
                    }}
                    className="flex-1 min-h-[42px] rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[42px] rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Save to Dossier
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Temporal Evolution Comparison Modal */}
        {showCompareModal && compareContext?.currentScan && (() => {
          const {
            priors = [],
            selectedPriorId,
            uploadedPrior,
            currentScan,
          } = compareContext;
          const selectedArchivePrior = selectedPriorId
            ? priors.find((p) => String(p.id || p.scan_code) === String(selectedPriorId)) || null
            : null;
          const activePrior = uploadedPrior || selectedArchivePrior;
          const deltaMetrics = activePrior
            ? buildTemporalDeltaSummary(activePrior, currentScan)
            : null;
          const currentTier = computeConsistentRiskTier(currentScan.riskScore);
          const priorTier = activePrior ? computeConsistentRiskTier(activePrior.riskScore) : null;

          return (
            <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 md:p-6">
              <div className="bg-white rounded-3xl p-4 md:p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto space-y-4 md:space-y-5 shadow-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="min-w-0">
                    <h3 className="text-sm md:text-base font-bold text-slate-900 flex items-center gap-1.5">
                      <GitCompare className="w-4 h-4 md:w-5 md:h-5 text-blue-600 flex-shrink-0" />
                      <span className="truncate">{modalLabels.title}</span>
                    </h3>
                    <p className="text-[11px] md:text-xs text-slate-500">{modalLabels.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCompareModal(false)}
                    className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <input
                  type="file"
                  ref={compareFileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleCustomCompareUpload}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5 items-stretch">
                  {/* Left Card: Dedicated Upload Prior Photo Dropzone OR Scored Prior Scan */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-slate-600 uppercase">
                        පෙර ස්කෑන් පරීක්ෂණය / Prior Scan
                      </span>
                      <div className="flex items-center gap-1.5">
                        {priors.length > 0 ? (
                          <select
                            aria-label="Or pick from saved scans"
                            value={selectedPriorId || ''}
                            onChange={handleSelectPriorScan}
                            className="text-[10px] font-semibold bg-white px-2 py-1 rounded-lg border border-slate-200 cursor-pointer max-w-[175px]"
                          >
                            <option value="">Or pick from saved scans ({priors.length})</option>
                            {priors.map((p) => {
                              const pid = p.id || p.scan_code;
                              const tier = computeConsistentRiskTier(p.riskScore);
                              return (
                                <option key={pid} value={pid}>
                                  {p.date || p.formattedTimestamp} — {p.riskScore !== null ? `${p.riskScore}%` : `${p.confidence}%`} ({tier})
                                </option>
                              );
                            })}
                          </select>
                        ) : isLoadingCompare ? (
                          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Checking archive...
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {!activePrior ? (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dropped = e.dataTransfer?.files?.[0];
                          if (dropped) analyzeUploadedPriorFile(dropped);
                        }}
                        className="flex-1 min-h-[260px] p-4 rounded-xl bg-white border-2 border-dashed border-blue-200 hover:border-blue-400 transition flex flex-col items-center justify-center text-center space-y-3"
                      >
                        <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 max-w-xs">
                          <p className="text-xs font-extrabold text-slate-900">
                            Upload Older Photo of This Lesion / පෙර ඡායාරූපයක් එක් කරන්න
                          </p>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Scored through the exact same diagnostic AI pipeline using today&apos;s patient profile ({getSiteLabel(currentScan.loc)}) so both risk scores match cleanly.
                          </p>
                        </div>

                        <div className="w-full max-w-[220px] space-y-1 text-left">
                          <label className="block text-[9px] font-bold uppercase text-slate-400">
                            Prior Photo Timeframe (Optional)
                          </label>
                          <select
                            value={priorTimeframe}
                            onChange={(e) => setPriorTimeframe(e.target.value)}
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                          >
                            <option value="1 Month Ago">1 Month Ago</option>
                            <option value="3 Months Ago">3 Months Ago</option>
                            <option value="6 Months Ago">6 Months Ago</option>
                            <option value="1 Year Ago">1 Year Ago</option>
                          </select>
                        </div>

                        <button
                          type="button"
                          onClick={() => compareFileInputRef.current?.click()}
                          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Select Older Lesion Photo</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="relative">
                          {activePrior.rawImageUrl && (
                            <img
                              src={activePrior.rawImageUrl}
                              alt="Prior Raw Lesion"
                              className="w-full h-44 object-contain bg-slate-950 rounded-xl border border-slate-200"
                            />
                          )}
                          {isScoringPrior && (
                            <div className="absolute inset-0 bg-slate-900/70 rounded-xl flex flex-col items-center justify-center text-white gap-2">
                              <RefreshCw className="w-6 h-6 animate-spin text-blue-300" />
                              <span className="text-[11px] font-bold">
                                Scoring prior photo via /predict...
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2 bg-white rounded-xl border border-slate-200">
                            <span className="text-[9px] text-slate-400 font-bold uppercase block">
                              PRIOR TIMEFRAME / DATE
                            </span>
                            {activePrior.isUploadedPrior ? (
                              <select
                                value={priorTimeframe}
                                onChange={(e) => {
                                  const nextFrame = e.target.value;
                                  setPriorTimeframe(nextFrame);
                                  setCompareContext((prev) =>
                                    prev?.uploadedPrior
                                      ? {
                                          ...prev,
                                          uploadedPrior: { ...prev.uploadedPrior, date: nextFrame },
                                        }
                                      : prev
                                  );
                                }}
                                className="w-full mt-0.5 text-xs font-bold text-slate-800 bg-transparent outline-none cursor-pointer"
                              >
                                <option value="1 Month Ago">1 Month Ago</option>
                                <option value="3 Months Ago">3 Months Ago</option>
                                <option value="6 Months Ago">6 Months Ago</option>
                                <option value="1 Year Ago">1 Year Ago</option>
                              </select>
                            ) : (
                              <span className="font-bold text-slate-800 truncate block">
                                {activePrior.formattedTimestamp || activePrior.date || 'Archived'}
                              </span>
                            )}
                          </div>
                          <div className="p-2 bg-white rounded-xl border border-slate-200">
                            <span className="text-[9px] text-slate-400 font-bold uppercase block">
                              {modalLabels.riskScore}
                            </span>
                            <span className="font-bold text-blue-700">
                              {activePrior.riskScore !== null
                                ? `${activePrior.riskScore}%`
                                : isScoringPrior
                                  ? 'Scoring...'
                                  : 'Unrecorded'}
                            </span>
                          </div>
                        </div>

                        <div className="p-2 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-slate-700 truncate">
                            {getLocalizedDisease(activePrior.code, activePrior.diagnosis, lang)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${getTierBadgeClass(priorTier)}`}
                          >
                            {priorTier}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => compareFileInputRef.current?.click()}
                            disabled={isScoringPrior}
                            className="flex-1 min-h-[34px] text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 cursor-pointer disabled:opacity-60"
                          >
                            Upload Another Photo
                          </button>
                          <button
                            type="button"
                            onClick={handleResetPriorUpload}
                            disabled={isScoringPrior}
                            className="min-h-[34px] px-3 text-[11px] font-bold text-slate-600 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 cursor-pointer disabled:opacity-60"
                          >
                            Clear
                          </button>
                        </div>
                      </>
                    )}

                    {priorScoreError && (
                      <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-1.5">
                        {priorScoreError}
                      </p>
                    )}
                  </div>

                  {/* Right Card: Current Assessment (Strictly Raw Image, Never Grad-CAM) */}
                  <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-2.5 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-blue-700 uppercase">
                        {modalLabels.current}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                        {currentScan.date}
                      </span>
                    </div>

                    {currentScan.rawImageUrl && (
                      <img
                        src={currentScan.rawImageUrl}
                        alt="Current Raw Lesion"
                        className="w-full h-44 object-contain bg-slate-950 rounded-xl border border-blue-200"
                      />
                    )}

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 bg-white rounded-xl border border-blue-100">
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          ANATOMICAL SITE
                        </span>
                        <span className="font-bold text-slate-900 truncate block">
                          {getSiteLabel(currentScan.loc)}
                        </span>
                      </div>
                      <div className="p-2 bg-white rounded-xl border border-blue-100">
                        <span className="text-[9px] text-slate-400 font-bold uppercase block">
                          {modalLabels.riskScore}
                        </span>
                        <span className="font-bold text-blue-700">
                          {currentScan.riskScore !== null
                            ? `${currentScan.riskScore}%`
                            : `${currentScan.confidence}%`}
                        </span>
                      </div>
                    </div>

                    <div className="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-slate-800 truncate">
                        {getLocalizedDisease(currentScan.code, currentScan.diagnosis, lang)}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${getTierBadgeClass(currentTier)}`}
                      >
                        {currentTier}
                      </span>
                    </div>

                    <p className="text-[10px] text-slate-500 mt-auto leading-relaxed">
                      Showing raw clinical photograph only (Grad-CAM overlay excluded). Risk Tier follows the shared ≥45% High Risk / 25–44.9% Moderate Risk / &lt;25% Low Risk calibration scale.
                    </p>
                  </div>
                </div>

                {/* Bottom Delta Summary Banner */}
                {deltaMetrics ? (
                  <div className="p-3.5 bg-slate-900 text-white rounded-2xl space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-emerald-400" />
                        {modalLabels.morphTitle}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-slate-300">
                          {deltaMetrics.riskTierSummary}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${deltaMetrics.directionBadgeClass}`}
                        >
                          {deltaMetrics.directionBadge}
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">
                          {modalLabels.surfaceChange}
                        </p>
                        <p className={`font-semibold mt-0.5 ${deltaMetrics.riskDeltaTone}`}>
                          {deltaMetrics.riskDeltaLabel}
                        </p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
                        <p className="text-[9px] text-slate-400 font-bold uppercase">
                          {modalLabels.colorDelta}
                        </p>
                        <p className="font-medium text-slate-200 mt-0.5">
                          {deltaMetrics.symptomSummary}
                        </p>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Note: Smartphone/dermoscopic images without a physical scale ruler do not measure lesion diameter in millimeters.
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-slate-900 text-white flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-blue-400" />
                        Ready for Longitudinal Comparison
                      </p>
                      <p className="text-[11px] text-slate-300">
                        Upload an older lesion photo on the left (or pick an archived scan) to calculate the risk score delta and tier progression.
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold border flex-shrink-0 ${getTierBadgeClass(currentTier)}`}
                    >
                      Current: {currentTier}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowCompareModal(false)}
                  className="w-full min-h-[42px] bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs cursor-pointer"
                >
                  {modalLabels.close}
                </button>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
