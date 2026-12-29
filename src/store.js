import { useSyncExternalStore } from 'react'

// Publishable values: safe in public code. The database only allows the three functions below.
const URL_ = 'https://zffgfawpwlihdcnyqnou.supabase.co'
const KEY = 'sb_publishable_0aRw-g3p2dFmLXz6WAeAeg_Dt5Q7Mvc'

const read = () => { try { return localStorage.getItem('token') } catch { return null } }
const keep = t => { try { t ? localStorage.setItem('token', t) : localStorage.removeItem('token') } catch { /* private mode */ } }

let token = read(), timer, queue = Promise.resolve(), dirty = false
let state = { done: {}, notes: {}, user: null, ready: !token, status: '' }
const subs = new Set()
const set = patch => { state = { ...state, ...patch }; subs.forEach(f => f()) }
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => state)

async function rpc(fn, args, extra) {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args), ...extra })
  const data = await r.json()
  if (!r.ok) throw new Error(data?.message || 'Request failed')
  return data
}
function open(a) {
  token = a.token; keep(token)
  set({ user: a.name, done: a.data.done || {}, notes: a.data.notes || {}, ready: true, status: '' })
}
function load() {
  rpc('load_progress', { p_token: token }).then(a => { if (a) open(a); else { token = null; keep(null); set({ ready: true }) } })
    .catch(() => set({ ready: true, status: 'Could not reach the server. Check your internet and sign in again.' }))
}
if (token) load()

export async function enter({ name, email, password }, isNew) {
  set({ status: 'Please wait…' })
  try {
    const a = await rpc('enter', { p_name: name, p_email: email, p_password: password, p_new: isNew })
    if (a.error) set({ status: a.error + '.' }); else open(a)
  } catch (e) { set({ status: e.message + '. Please try again.' }) }
}
const body = () => ({ p_token: token, p_data: { done: state.done, notes: state.notes } })
function push(extra) {
  if (!token || !dirty) return queue
  dirty = false
  const args = body()
  queue = queue.then(() => rpc('save_progress', args, extra)).then(ok => { if (!ok) throw new Error('Account not found'); set({ status: 'Saved.' }) })
    .catch(e => { dirty = true; set({ status: 'Not saved yet: ' + e.message }) })
  return queue
}
addEventListener('pagehide', () => push({ keepalive: true }))
export async function signOut() {
  clearTimeout(timer); await push()
  if (dirty) return
  token = null; keep(null); set({ user: null, done: {}, notes: {}, status: '' })
}
export function update(kind, key, value) {
  set({ [kind]: { ...state[kind], [key]: value }, status: 'Saving…' })
  dirty = true
  clearTimeout(timer)
  timer = setTimeout(push, 700)
}
