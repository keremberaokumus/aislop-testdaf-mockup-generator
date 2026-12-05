import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  getAuth,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import { store } from './store.js';

const CUSTOM_FB_KEY = 'testdaf_custom_firebase_config';

class FirebaseSyncManager {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null;
    this.user = null;
    this.unsubSnapshot = null;
    this.syncTimer = null;
    this.appId = typeof window.__app_id !== 'undefined' ? window.__app_id : 'testdaf-studio-ghpages';
  }

  getConfig() {
    if (typeof window.__firebase_config !== 'undefined' && window.__firebase_config) {
      return typeof window.__firebase_config === 'string'
        ? JSON.parse(window.__firebase_config)
        : window.__firebase_config;
    }
    try {
      const saved = localStorage.getItem(CUSTOM_FB_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  saveCustomConfig(rawJson) {
    const parsed = JSON.parse(rawJson);
    if (!parsed.apiKey || !parsed.projectId) {
      throw new Error('Ungültige Firebase-Konfiguration (apiKey und projectId erforderlich).');
    }
    localStorage.setItem(CUSTOM_FB_KEY, JSON.stringify(parsed));
    this.init();
  }

  init() {
    const config = this.getConfig();
    this.updateSyncBadge('local', 'Lokal');
    if (!config) return false;

    try {
      this.app = initializeApp(config);
      this.auth = getAuth(this.app);
      this.db = getFirestore(this.app);

      onAuthStateChanged(this.auth, (user) => {
        this.user = user;
        this.renderAccountUI();
        if (user) {
          this.attachUserListener(user.uid);
        } else {
          if (this.unsubSnapshot) this.unsubSnapshot();
          this.updateSyncBadge('local', 'Gast (Lokal)');
        }
      });

      window.__scheduleCloudSync = () => this.schedulePush();
      return true;
    } catch (err) {
      console.warn('Firebase init error:', err);
      this.updateSyncBadge('error', 'Config-Fehler');
      return false;
    }
  }

  userDocRef(uid) {
    return doc(this.db, 'artifacts', this.appId, 'users', uid, 'studioData', 'main');
  }

  attachUserListener(uid) {
    if (this.unsubSnapshot) this.unsubSnapshot();
    this.updateSyncBadge('syncing', 'Syncing...');

    this.unsubSnapshot = onSnapshot(
      this.userDocRef(uid),
      (snap) => {
        if (snap.exists()) {
          store.mergeCloudData(snap.data());
        } else {
          this.pushNow();
        }
        this.updateSyncBadge('synced', 'Synchronisiert');
      },
      (err) => {
        console.warn('Firestore snapshot error:', err);
        this.updateSyncBadge('error', 'Offline / Lokal');
      }
    );
  }

  schedulePush() {
    if (!this.user || !this.db) return;
    this.updateSyncBadge('syncing', 'Speichert...');
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.pushNow(), 1100);
  }

  async pushNow() {
    if (!this.user || !this.db) return;
    try {
      await setDoc(
        this.userDocRef(this.user.uid),
        {
          history: store.state.history,
          vocabDeck: store.state.vocabDeck,
          clozeStats: store.state.clozeStats,
          updatedAt: Date.now()
        },
        { merge: true }
      );
      this.updateSyncBadge('synced', 'Synchronisiert');
    } catch (err) {
      console.warn('Cloud push error:', err);
      this.updateSyncBadge('error', 'Sync-Fehler');
    }
  }

  async signInGoogle() {
    if (!this.auth) throw new Error('Bitte zuerst eine Firebase-Konfiguration hinterlegen.');
    const provider = new GoogleAuthProvider();
    await signInWithPopup(this.auth, provider);
  }

  async signInEmail(email, password) {
    if (!this.auth) throw new Error('Bitte zuerst eine Firebase-Konfiguration hinterlegen.');
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async registerEmail(email, password) {
    if (!this.auth) throw new Error('Bitte zuerst eine Firebase-Konfiguration hinterlegen.');
    await createUserWithEmailAndPassword(this.auth, email, password);
  }

  async resetPassword(email) {
    if (!this.auth) throw new Error('Bitte zuerst eine Firebase-Konfiguration hinterlegen.');
    await sendPasswordResetEmail(this.auth, email);
  }

  async logout() {
    if (!this.auth) return;
    await signOut(this.auth);
  }

  updateSyncBadge(status, label) {
    const el = document.getElementById('sync-status-pill');
    const txt = document.getElementById('sync-status-text');
    if (!el || !txt) return;
    el.className = `sync-pill ${status}`;
    txt.textContent = label;
  }

  renderAccountUI() {
    const btn = document.getElementById('account-trigger-btn');
    if (!btn) return;
    if (this.user) {
      const name = this.user.displayName || this.user.email?.split('@')[0] || 'Konto';
      btn.textContent = `👤 ${name}`;
    } else {
      btn.textContent = 'Anmelden / Sync';
    }
  }
}

export const firebaseSync = new FirebaseSyncManager();
