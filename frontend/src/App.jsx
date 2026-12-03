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

  const buildSymptomProgressionText = (priorScan, currentScan) => {
    const currFlags = currentScan?.symptoms || {};
    const prevFlags = priorScan?.symptoms || {};

    if (!priorScan || priorScan.isManualUpload) {
      const activeCurr = [
        currFlags.isEvolving && 'Evolution (size/shape/color change)',
        currFlags.isBleeding && 'Bleeding / Oozing',
        currFlags.isItchy && 'Persistent Itching / Pain',
      ].filter(Boolean);
      return activeCurr.length > 0
        ? `Current reported ABCDE symptoms: ${activeCurr.join(', ')}. Prior symptom log unavailable for manually uploaded photo.`
        : 'No ABCDE evolving, bleeding, or itching symptoms reported on current assessment.';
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
    if (!priorScan || priorScan.isManualUpload) {
      return {
        riskDeltaLabel: 'Visual Side-by-Side Only (Prior Local Photo Not Analyzed)',
        riskDeltaTone: 'text-blue-300',
        riskTierSummary: `Current Triage Tier: ${currentScan?.risk || 'Low (Benign)'}`,
        symptomSummary: buildSymptomProgressionText(priorScan, currentScan),
      };
    }

    const priorRisk =
      typeof priorScan.riskScore === 'number'
        ? priorScan.riskScore
        : computeScanRiskScore(priorScan);
    const currentRisk =
      typeof currentScan?.riskScore === 'number'
        ? currentScan.riskScore
        : computeScanRiskScore(currentScan);

    let riskDeltaLabel = 'Model risk probability delta unavailable for archived baseline';
    let riskDeltaTone = 'text-slate-300';

    if (priorRisk !== null && currentRisk !== null) {
      const diff = Number((currentRisk - priorRisk).toFixed(1));
      const sign = diff > 0 ? '+' : '';
      const statusSuffix =
        diff >= 5
          ? '(Elevated Malignant Risk)'
          : diff <= -5
            ? '(Reduced Malignant Risk)'
            : '(Stable Risk Profile)';
      riskDeltaLabel = `${sign}${diff.toFixed(1)}% Risk Score Change ${statusSuffix}`;
      riskDeltaTone =
        diff >= 5 ? 'text-rose-400' : diff <= -5 ? 'text-emerald-400' : 'text-blue-300';
    }

    const priorTier = priorScan.risk || 'Unknown';
    const currentTier = currentScan?.risk || 'Low (Benign)';
    const riskTierSummary =
      priorTier !== currentTier
        ? `Risk Tier Shift: ${priorTier} → ${currentTier}`
        : `Risk Tier Unchanged: ${currentTier}`;

    return {
      riskDeltaLabel,
      riskDeltaTone,
      riskTierSummary,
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
      loc: inputObj.loc || 'unknown',
      diagnosis: inputObj.diagnosis || result.prediction.diagnosis,
      code: inputObj.code || result.prediction.code,
      risk: inputObj.risk || result.prediction.risk_level,
      confidence: Number(
        parseFloat(inputObj.confidence ?? result.prediction.confidence ?? 0).toFixed(1)
      ),
      classProbabilities: inputObj.classProbabilities || result.class_probabilities || [],
      symptoms: inputObj.symptoms || { isEvolving: false, isBleeding: false, isItchy: false },
      clinicalRedFlags: inputObj.clinicalRedFlags || result.clinical_red_flags || [],
      rawImageUrl: safeRawPreview,
    };
    currentScan.riskScore = computeScanRiskScore(currentScan);

    setCompareContext({
      mode: 'loading',
      priors: [],
      selectedPriorId: null,
      manualPrior: null,
      currentScan,
      fetchError: null,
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

      // Offline / unconfigured fallback: inspect local archived history, never using heatmap overlays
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
          .map((entry) => ({
            ...entry,
            rawImageUrl: getRawScanImageUrl(entry),
            riskScore: computeScanRiskScore(entry),
          }));
      }

      // Only compare with prior scans that actually have a stored raw photo
      const validRawPriors = resolvedPriors.filter((item) => Boolean(item.rawImageUrl));

      setCompareContext({
        mode: validRawPriors.length > 0 ? 'prior_found' : 'baseline_only',
        priors: validRawPriors,
        selectedPriorId: validRawPriors[0]?.id || validRawPriors[0]?.scan_code || null,
        manualPrior: null,
        currentScan,
        fetchError,
      });
    } finally {
      setIsLoadingCompare(false);
    }
  };

  const handleCustomCompareUpload = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    const url = URL.createObjectURL(selected);
    const fileDate = selected.lastModified
      ? new Date(selected.lastModified).toLocaleDateString('en-CA')
      : 'Local Device Photo';

    setCompareContext((prev) =>
      prev
        ? {
            ...prev,
            mode: 'manual_photo',
            manualPrior: {
              isManualUpload: true,
              rawImageUrl: url,
              date: fileDate,
              fileName: selected.name,
              riskScore: null,
            },
          }
        : prev
    );
    e.target.value = '';
  };

  const handleSelectPriorScan = (e) => {
    const val = e.target.value;
    if (val === 'upload') {
      compareFileInputRef.current?.click();
      return;
    }
    setCompareContext((prev) =>
      prev
        ? {
            ...prev,
            mode: 'prior_found',
            selectedPriorId: val,
            manualPrior: null,
          }
        : prev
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
            mode,
            priors = [],
            selectedPriorId,
            manualPrior,
            currentScan,
          } = compareContext;
          const activePrior =
            mode === 'manual_photo'
              ? manualPrior
              : priors.find(
                  (p) => String(p.id || p.scan_code) === String(selectedPriorId)
                ) || priors[0] || null;
          const deltaMetrics =
            activePrior ? buildTemporalDeltaSummary(activePrior, currentScan) : null;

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

                {isLoadingCompare ? (
                  <div className="py-12 text-center space-y-3">
                    <RefreshCw className="w-7 h-7 text-blue-600 animate-spin mx-auto" />
                    <p className="text-xs font-bold text-slate-700">
                      Fetching archived prior scans from Supabase...
                    </p>
                  </div>
                ) : activePrior ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
                      {/* Left Card: Real Prior Scan or Manually Uploaded Device Photo */}
                      <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-slate-500 uppercase">
                            {activePrior.isManualUpload
                              ? 'MANUAL PRIOR PHOTO (DEVICE)'
                              : modalLabels.baseline}
                          </span>
                          {priors.length > 0 ? (
                            <select
                              value={activePrior.isManualUpload ? 'upload' : selectedPriorId || ''}
                              onChange={handleSelectPriorScan}
                              className="text-[11px] font-semibold bg-white px-2 py-1 rounded-lg border border-slate-200 cursor-pointer max-w-[190px]"
                            >
                              {priors.map((p) => {
                                const pid = p.id || p.scan_code;
                                return (
                                  <option key={pid} value={pid}>
                                    {p.date || p.formattedTimestamp} — {p.riskScore !== null ? `${p.riskScore}% Risk` : `${p.confidence}%`}
                                  </option>
                                );
                              })}
                              <option value="upload">Upload Older Photo...</option>
                            </select>
                          ) : (
                            <button
                              type="button"
                              onClick={() => compareFileInputRef.current?.click()}
                              className="text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 cursor-pointer"
                            >
                              Change Photo
                            </button>
                          )}
                        </div>

                        {activePrior.rawImageUrl && (
                          <img
                            src={activePrior.rawImageUrl}
                            alt="Prior Raw Lesion"
                            className="w-full h-44 object-contain bg-slate-950 rounded-xl border border-slate-200"
                          />
                        )}

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="p-2 bg-white rounded-xl border border-slate-200">
                            <span className="text-[9px] text-slate-400 font-bold uppercase block">
                              SCAN DATE
                            </span>
                            <span className="font-bold text-slate-800 truncate block">
                              {activePrior.formattedTimestamp || activePrior.date || 'Recorded'}
                            </span>
                          </div>
                          <div className="p-2 bg-white rounded-xl border border-slate-200">
                            <span className="text-[9px] text-slate-400 font-bold uppercase block">
                              {modalLabels.riskScore}
                            </span>
                            <span className="font-bold text-blue-700">
                              {activePrior.isManualUpload
                                ? 'Not Run (Visual Only)'
                                : activePrior.riskScore !== null
                                  ? `${activePrior.riskScore}%`
                                  : 'Unrecorded'}
                            </span>
                          </div>
                        </div>

                        {!activePrior.isManualUpload && (
                          <div className="p-2 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-700 truncate">
                              {getLocalizedDisease(activePrior.code, activePrior.diagnosis, lang)}
                            </span>
                            <span className="font-bold text-slate-600 flex-shrink-0">
                              {activePrior.risk}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Right Card: Current Assessment (Strictly Raw Image, Never Grad-CAM) */}
                      <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-2.5">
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

                        <div className="p-2 bg-white rounded-xl border border-blue-100 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-slate-800 truncate">
                            {getLocalizedDisease(currentScan.code, currentScan.diagnosis, lang)}
                          </span>
                          <span className="font-bold text-blue-700 flex-shrink-0">
                            {currentScan.risk}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Temporal Progression Summary */}
                    {deltaMetrics && (
                      <div className="p-3.5 bg-slate-900 text-white rounded-2xl space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold flex items-center gap-1.5">
                            <Activity className="w-4 h-4 text-emerald-400" />
                            {modalLabels.morphTitle}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-400">
                            {deltaMetrics.riskTierSummary}
                          </span>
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
                    )}
                  </>
                ) : (
                  /* First Visit: Baseline Recorded State */
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 flex-shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                          Baseline Recorded
                        </span>
                        <p className="text-xs font-medium text-emerald-950 leading-relaxed">
                          No prior scan found for this lesion. This image is saved as your baseline for future ABCDE &apos;E&apos; (Evolution) follow-up comparisons.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                      <div className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-blue-700 uppercase">
                            Baseline Scan (Day 0)
                          </span>
                          <span className="text-[10px] font-mono font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                            {currentScan.date}
                          </span>
                        </div>
                        {currentScan.rawImageUrl && (
                          <img
                            src={currentScan.rawImageUrl}
                            alt="Baseline Scan Day 0"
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
                      </div>

                      <div className="p-5 rounded-2xl bg-slate-50 border border-dashed border-slate-300 flex flex-col items-center justify-center text-center space-y-3">
                        <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
                          <Upload className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 max-w-xs">
                          <h4 className="text-xs font-extrabold text-slate-900">
                            Have an Older Photo on Your Device?
                          </h4>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            Upload a previous photo from your gallery to visually compare lesion changes side by side with today&apos;s raw scan.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => compareFileInputRef.current?.click()}
                          className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          <span>Upload Prior Photo for Visual Comparison</span>
                        </button>
                      </div>
                    </div>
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
