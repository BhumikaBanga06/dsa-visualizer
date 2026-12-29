import { useState } from 'react'
import { useStore, enter } from './store.js'

export default function Login() {
  const { status } = useStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isNew, setNew] = useState(false)
  return <main className="gate" id="main">
    <h1 translate="no">DSA Adda</h1>
    <p>One station a day. Ride from arrays to graphs.</p>
    <ol className="route"><li>Arrays</li><li>Trees</li><li>Graphs</li></ol>
    <form className="panel login" onSubmit={e => { e.preventDefault(); enter({ name, email, password }, isNew) }}>
      <h2>{isNew ? 'Create account' : 'Sign in'}</h2>
      {isNew && <label>Name<input name="name" required maxLength={60} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>}
      <label>Gmail<input name="email" type="email" required pattern="[^@ ]+@gmail[.]com" title="Enter your Gmail address" autoComplete="email" spellCheck={false} value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Password<input name="password" type="password" required minLength={8} maxLength={72} autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} /></label>
      <div className="buttons">
        <button className="main">{isNew ? 'Create account' : 'Sign in'}</button>
        <button type="button" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'I’m new here'}</button>
      </div>
      <p aria-live="polite">{status}</p>
      <p>Your Gmail is never shown to anyone. Use a password you don’t use anywhere else.</p>
    </form>
  </main>
}
