import { useEffect, useState } from 'react';

// HSW365 owner login (public/owner-login.js). The owner signs in with a PIN only; the script sets
// window.HSW_OWNER / window.HSW_OWNER_TOKEN and fires "hsw-owner" whenever that changes. The API never
// trusts this flag: requests carry the token in X-HSW-Owner and the server re-checks it.
const read = () => ({ owner: Boolean(window.HSW_OWNER), token: window.HSW_OWNER ? window.HSW_OWNER_TOKEN || '' : '' });

export function ownerHeaders() {
  return window.HSW_OWNER && window.HSW_OWNER_TOKEN ? { 'X-HSW-Owner': window.HSW_OWNER_TOKEN } : {};
}

export function openOwnerLogin() {
  if (window.hswOwner) window.hswOwner.open();
}

export function useHswOwner() {
  const [state, setState] = useState(read);
  useEffect(() => {
    const sync = () => setState(read());
    window.addEventListener('hsw-owner', sync);
    // owner-login.js loads after the app bundle; pick up the saved session once it has been re-checked.
    let alive = true;
    const whenReady = () => { if (window.HSW_OWNER_READY) window.HSW_OWNER_READY.then(() => { if (alive) sync(); }); };
    if (window.HSW_OWNER_READY) whenReady(); else window.addEventListener('load', whenReady, { once: true });
    sync();
    return () => { alive = false; window.removeEventListener('hsw-owner', sync); window.removeEventListener('load', whenReady); };
  }, []);
  return state;
}
