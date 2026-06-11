import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { SEED_QUIZZES, SEED_VIDEOS } from '../data/seedVideos';
import { getChildrenForParent } from '../services/childService';
import { getQuizzes, getVideos } from '../services/contentService';
import {
  clearActiveChildId,
  getActiveChildId,
  setActiveChildId,
} from '../services/activeChildService';
import { isFirebaseConfigured } from '../config/firebase';
import { subscribeToAuth } from '../services/authService';
import {
  AppMode,
  ChildProfile,
  ParentProfile,
  Quiz,
  Video,
} from '../types';

interface KidScopeContextValue {
  loading: boolean;
  isDemoMode: boolean;
  parent: ParentProfile | null;
  child: ChildProfile | null;
  children: ChildProfile[];
  appMode: AppMode;
  videos: Video[];
  quizzes: Quiz[];
  setParent: (parent: ParentProfile | null) => void;
  setChild: (child: ChildProfile | null) => void;
  registerChild: (child: ChildProfile) => Promise<void>;
  selectChild: (child: ChildProfile) => Promise<void>;
  updateChildProfile: (child: ChildProfile) => void;
  setAppMode: (mode: AppMode) => void;
  signOut: () => Promise<void>;
  refreshContent: () => Promise<void>;
}

const KidScopeContext = createContext<KidScopeContextValue | null>(null);

async function resolveActiveChild(kids: ChildProfile[]): Promise<ChildProfile | null> {
  if (kids.length === 0) return null;
  const storedId = await getActiveChildId();
  const active = kids.find((k) => k.id === storedId) ?? kids[0];
  await setActiveChildId(active.id);
  return active;
}

export function KidScopeProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [parent, setParent] = useState<ParentProfile | null>(null);
  const [childList, setChildList] = useState<ChildProfile[]>([]);
  const [child, setChild] = useState<ChildProfile | null>(null);
  const [appMode, setAppMode] = useState<AppMode>('parent');
  const [videos, setVideos] = useState<Video[]>(SEED_VIDEOS);
  const [quizzes, setQuizzes] = useState<Quiz[]>(SEED_QUIZZES);

  const refreshContent = useCallback(async () => {
    const [v, q] = await Promise.all([getVideos(), getQuizzes()]);
    setVideos(v);
    setQuizzes(q);
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const selectChild = useCallback(async (next: ChildProfile) => {
    setChild(next);
    await setActiveChildId(next.id);
  }, []);

  const registerChild = useCallback(async (next: ChildProfile) => {
    setChildList((prev) => {
      if (prev.some((c) => c.id === next.id)) return prev;
      return [...prev, next];
    });
    await selectChild(next);
  }, [selectChild]);

  const updateChildProfile = useCallback((updated: ChildProfile) => {
    setChild(updated);
    setChildList((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = subscribeToAuth(async (user) => {
      if (!user) {
        setParent(null);
        setChild(null);
        setChildList([]);
        await clearActiveChildId();
        setLoading(false);
        return;
      }

      const profile: ParentProfile = {
        id: user.uid,
        email: user.email ?? '',
        displayName: user.displayName ?? user.email?.split('@')[0] ?? 'Parent',
      };
      setParent(profile);

      const kids = await getChildrenForParent(profile.id);
      setChildList(kids);
      if (kids.length > 0) {
        const active = await resolveActiveChild(kids);
        setChild(active);
      } else {
        setChild(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo<KidScopeContextValue>(
    () => ({
      loading,
      isDemoMode: !isFirebaseConfigured,
      parent,
      child,
      children: childList,
      appMode,
      videos,
      quizzes,
      setParent,
      setChild,
      registerChild,
      selectChild,
      updateChildProfile,
      setAppMode,
      refreshContent,
      signOut: async () => {
        const { signOutParent } = await import('../services/authService');
        await signOutParent();
        setParent(null);
        setChild(null);
        setChildList([]);
        await clearActiveChildId();
        setAppMode('parent');
      },
    }),
    [
      loading,
      parent,
      child,
      childList,
      appMode,
      videos,
      quizzes,
      registerChild,
      selectChild,
      updateChildProfile,
      refreshContent,
    ],
  );

  return (
    <KidScopeContext.Provider value={value}>{children}</KidScopeContext.Provider>
  );
}

export function useKidScope(): KidScopeContextValue {
  const ctx = useContext(KidScopeContext);
  if (!ctx) {
    throw new Error('useKidScope must be used within KidScopeProvider');
  }
  return ctx;
}
