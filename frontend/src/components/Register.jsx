import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setError(null)
    try {
      await api('/auth/register', { method: 'POST', body: { email, password } })
      // auto login
      const res = await api('/auth/login', { method: 'POST', body: { email, password } })
      localStorage.setItem('token', res.access_token)
      localStorage.setItem('email', email)
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
      <h2>Register</h2>
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
      {error && <div style={{ color: 'red' }}>{error}</div>}
      <button type="submit">Create account</button>
      <div>Already have an account? <Link to="/login">Login</Link></div>
    </form>
  )
}
