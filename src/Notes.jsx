import Q from './data.json'
import { useStore, signOut } from './store.js'

export default function Notes() {
  const { user, status, notes } = useStore()
  const mine = Q.filter(q => notes[q.s])
  return <main className="learn solo" id="main"><div className="content">
    <div className="panel"><h1>{user ? `Hi, ${user}` : 'Guest'}</h1><p>{user ? 'Your progress and notes are saved.' : ''}</p><button onClick={signOut}>{user ? 'Sign out' : 'Back to login'}</button><p aria-live="polite">{status}</p></div>
    <h2>My question notes</h2>
    {mine.length ? mine.map(q => <div className="panel card" key={q.s}><a href={'#p-' + q.p}>{q.t}</a><p className="pre">{notes[q.s]}</p></div>) : <p>No notes yet. Open any question and add one under it.</p>}
  </div></main>
}
