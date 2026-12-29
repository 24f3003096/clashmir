const firebaseConfig = {
  apiKey: "AIzaSyANbZGrcisIR0dYjJDH_tCH64AEIXAbNqQ",
  authDomain: "skyfall-blades.firebaseapp.com",
  databaseURL: "https://skyfall-blades-default-rtdb.firebaseio.com",
  projectId: "skyfall-blades",
  storageBucket: "skyfall-blades.firebasestorage.app",
  messagingSenderId: "871480437052",
  appId: "1:871480437052:web:c4d46cacf508365cb5d639",
  measurementId: "G-4CBJL1MDP3"
};
// publicRooms/CODE holds the small listing entry, so browsing never downloads game traffic.
// Room layout: rooms/CODE/{isPublic, status, roomName, lastUpdated, host, guests/ID, up/ID/*, down/ID/msg/*, down/ID/state}
// Messages are JSON strings, because the database drops nulls and empty arrays.
window.SFNet = (() => {
  if (!window.firebase) return { ready: false };
  firebase.initializeApp(firebaseConfig);
  const db = firebase.database();
  const within = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('Could not reach the server. Check your connection.')), 8000))]);
  const stamp = () => firebase.database.ServerValue.TIMESTAMP;
  let offset = 0;
  db.ref('.info/serverTimeOffset').on('value', s => offset = s.val() || 0);
  const newId = () => Math.random().toString(36).slice(2, 7).toUpperCase();

  // One end of a host<->guest link
  function link(outRef, inRef, stateOut, stateIn, cleanup) {
    let pending = 0, subs = [];
    const c = {
      open: true, onData() {}, onClose() {},
      send(m) { if (c.open) outRef.push(JSON.stringify(m)).catch(e => console.warn(e)); },
      // latest snapshot wins; skip a frame rather than queue behind a slow connection
      sendState(s) { if (!c.open || pending > 3) return; pending++; stateOut.set(s).catch(() => {}).finally(() => pending--); },
      listen() {
        const sub = (ref, ev, fn) => { ref.on(ev, fn); subs.push(() => ref.off(ev, fn)); };
        sub(inRef, 'child_added', s => { if (!c.open) return; c.onData(JSON.parse(s.val())); s.ref.remove(); });
        if (stateIn) sub(stateIn, 'value', s => { if (c.open && s.val()) c.onData(JSON.parse(s.val())); });
      },
      watch(ref, fn) { ref.on('value', fn); subs.push(() => ref.off('value', fn)); },
      close() { if (!c.open) return; c.open = false; subs.forEach(f => f()); cleanup(); }
    };
    return c;
  }

  async function host(onGuest, onLost, isPublic) {
    let code, room;
    for (let i = 0; i < 5 && !room; i++) {
      code = newId();
      const r = db.ref('rooms/' + code);
      const res = await within(r.child('host').transaction(v => v === null ? Date.now() : undefined));
      if (res.committed) room = r;
    }
    if (!room) throw Error('Could not create a room. Try again.');
    await room.onDisconnect().remove();
    const entry = isPublic ? db.ref('publicRooms/' + code) : null;
    try { if (entry) await within(entry.onDisconnect().remove()); }
    catch (e) { room.remove(); throw Error('Public rooms are blocked. Publish the new database rules.'); }
    let info = null, beat = 0;
    const push = () => {
      const meta = { isPublic: !!isPublic, status: info.status, roomName: info.roomName, lastUpdated: stamp() };
      room.update(meta).catch(e => console.warn(e));
      if (entry) entry.set({ ...meta, stage: info.stage, players: info.players, maxPlayers: info.maxPlayers }).catch(e => console.warn(e));
    };
    const links = {}, guests = room.child('guests'), hostRef = room.child('host');
    let closed = false, seen = false;
    const added = s => {
      const id = s.key;
      const c = links[id] = link(room.child(`down/${id}/msg`), room.child('up/' + id), room.child(`down/${id}/state`), null, () => {
        delete links[id];
        if (!closed) ['guests/', 'up/', 'down/'].forEach(p => room.child(p + id).remove());
      });
      onGuest(c);
    };
    const removed = s => { const c = links[s.key]; if (c) { c.onClose(); c.close(); } };
    const alive = s => { if (s.val() !== null) seen = true; else if (seen && !closed) onLost(); };
    return {
      code,
      advertise(next) { if (closed) return; info = next; push(); beat ||= setInterval(() => push(), 30000); },
      listen() { guests.on('child_added', added); guests.on('child_removed', removed); hostRef.on('value', alive); },
      close() {
        if (closed) return; closed = true;
        clearInterval(beat);
        if (entry) { entry.onDisconnect().cancel(); entry.remove(); }
        guests.off('child_added', added); guests.off('child_removed', removed); hostRef.off('value', alive);
        Object.values(links).forEach(c => c.close());
        room.onDisconnect().cancel(); room.remove();
      }
    };
  }

  async function join(code) {
    if (!/^[A-Z0-9]{1,8}$/.test(code)) throw Error('Room not found. Check the code.');
    const room = db.ref('rooms/' + code);
    if (!(await within(room.child('host').once('value'))).exists()) throw Error('Room not found. Check the code.');
    const id = db.ref().push().key, me = room.child('guests/' + id);
    const mine = [me, room.child('up/' + id), room.child('down/' + id)];
    await Promise.all(mine.map(r => r.onDisconnect().remove()));
    await within(me.set(true));
    const c = link(room.child('up/' + id), room.child(`down/${id}/msg`), null, room.child(`down/${id}/state`), () => {
      mine.forEach(r => { r.onDisconnect().cancel(); r.remove(); });
    });
    const listen = c.listen;
    c.listen = () => {
      listen();
      const lost = s => { if (c.open && s.val() === null) { c.onClose(); c.close(); } };
      c.watch(room.child('host'), lost); c.watch(me, lost);
    };
    return c;
  }
  // live list of joinable rooms; returns a function that stops watching
  function watchPublic(onList, onError) {
    const ref = db.ref('publicRooms');
    let all = {};
    const emit = () => {
      const now = Date.now() + offset;
      onList(Object.entries(all).map(([code, r]) => ({ code, ...r }))
        .filter(r => r.isPublic === true && r.status === 'waiting' && r.players < r.maxPlayers && now - r.lastUpdated < 600000)
        .sort((a, b) => b.lastUpdated - a.lastUpdated).slice(0, 50));
    };
    const fn = ref.on('value', s => { all = s.val() || {}; emit(); }, onError);
    const timer = setInterval(emit, 15000); // drops entries that go stale while you watch
    return () => { clearInterval(timer); ref.off('value', fn); };
  }
  return { ready: true, host, join, watchPublic };
})();
