/* Keeps the two phones in step. Firebase holds:
     game/players/p1|p2 = { uid, step, ready, online }
     game/unlockAt      = moment (server time) when the code screen opens
     ticket             = the encrypted ticket link */
const cfg = window.GIFT_CONFIG;
// Several changes in the same instant become one screen update, never a nested one.
const queued = (fn) => { let on = false; return () => { if (!on) { on = true; queueMicrotask(() => { on = false; fn(); }); } }; };
const PARTNER = { p1: "p2", p2: "p1" };

export const configured = () => Boolean(cfg.firebase.apiKey && cfg.firebase.databaseURL);

export async function firebaseBackend(onChange) {
  const [{ initializeApp }, A, D] = await Promise.all([
    import("../vendor/firebase-app.js"), import("../vendor/firebase-auth.js"), import("../vendor/firebase-database.js")]);
  const app = initializeApp(cfg.firebase);
  const emu = location.hostname === "localhost" && window.GIFT_EMULATOR; // local tests only
  if (emu) D.forceWebSockets();
  const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence] });
  const db = D.getDatabase(app);
  if (emu) {
    A.connectAuthEmulator(auth, `http://localhost:${emu.auth}`, { disableWarnings: true });
    D.connectDatabaseEmulator(db, "localhost", emu.db);
  }
  const state = { loaded: false, connected: false, uid: null, players: {}, unlockAt: null, error: null };
  const emit = queued(() => onChange(state));
  let offset = 0, presenceFor = null;
  const mine = () => Object.keys(PARTNER).find((p) => state.players[p]?.uid === state.uid);
  const pref = (p) => D.ref(db, `game/players/${p}`);

  // Says "online" now, and asks the server to say "offline" if this phone drops.
  async function presence() {
    const p = mine();
    if (!p || !state.connected || presenceFor === p) return;
    presenceFor = p;
    try {
      await D.onDisconnect(D.child(pref(p), "online")).set(false);
      await D.set(D.child(pref(p), "online"), true);
    } catch { presenceFor = null; }
  }

  async function signIn() {
    for (let wait = 1000; ; wait = Math.min(wait * 2, 8000)) {
      try {
        await auth.authStateReady();
        return auth.currentUser || (await A.signInAnonymously(auth)).user;
      } catch (e) {
        state.error = e.code === "auth/network-request-failed" ? null : "signIn";
        emit();
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  }

  D.onValue(D.ref(db, ".info/connected"), (s) => {
    state.connected = s.val() === true;
    if (!state.connected) presenceFor = null;
    emit(); presence();
  });
  D.onValue(D.ref(db, ".info/serverTimeOffset"), (s) => { offset = s.val() || 0; });

  signIn().then((user) => {
    state.uid = user.uid; state.error = null;
    D.onValue(D.ref(db, "game"), (s) => {
      const g = s.val() || {};
      state.players = g.players || {};
      state.unlockAt = g.unlockAt || null;
      state.loaded = true;
      emit(); presence();
    });
  });

  // Phones freeze the connection while locked; coming back forces a fresh one.
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (Date.now() - hiddenAt > 5000) { D.goOffline(db); D.goOnline(db); }
  });

  const ignore = () => {};
  return {
    state,
    now: () => Date.now() + offset,
    async claim(p) {
      const r = await D.runTransaction(pref(p),
        (cur) => (cur && cur.uid !== state.uid ? undefined : cur || { uid: state.uid, step: 0, ready: false, online: true }),
        { applyLocally: false });
      return r.committed;
    },
    save(p, step, ready) { D.update(pref(p), { step, ready }).catch(ignore); },
    openTogether(seconds) {
      D.runTransaction(D.ref(db, "game/unlockAt"),
        (cur) => (cur ? undefined : Math.round(Date.now() + offset + seconds * 1000)), { applyLocally: false }).catch(ignore);
    },
    async ticket() { return (await D.get(D.ref(db, "ticket"))).val(); }
  };
}

/* ?preview in the address: try every screen alone, without Firebase.
   The other player is simulated and the test code is 01.01.2026. */
export async function previewBackend(onChange) {
  const step = Math.max(0, Math.min(5, Number(new URLSearchParams(location.search).get("step")) || 0));
  const jump = new URLSearchParams(location.search).has("step");
  const state = { loaded: true, connected: true, uid: "me", players: {}, unlockAt: null, error: null };
  const emit = queued(() => onChange(state));
  if (jump) state.players = { p1: { uid: "me", step, ready: step === 5 }, p2: { uid: "bot", step: 1, online: true } };
  setInterval(() => {
    const me = Object.values(state.players).find((p) => p.uid === "me");
    if (!me) return;
    const other = state.players.p1?.uid === "me" ? "p2" : "p1";
    const o = state.players[other] || { uid: "bot", step: -1, online: true };
    if (o.step < 5 && (o.step < me.step || me.ready)) { o.step++; o.ready = o.step === 5; state.players = { ...state.players, [other]: o }; emit(); }
  }, 2500);
  setTimeout(emit);
  return {
    state, now: () => Date.now(),
    async claim(p) { state.players = { ...state.players, [p]: { uid: "me", step: 0, ready: false } }; emit(); return true; },
    save(p, step, ready) { Object.assign(state.players[p], { step, ready }); emit(); },
    openTogether(s) { if (!state.unlockAt) { state.unlockAt = Date.now() + s * 1000; emit(); } },
    ticket: () => window.GiftCrypto.encrypt({ url: "https://example.com/test-ticket", note: "This is a test ticket." }, "01012026")
  };
}
