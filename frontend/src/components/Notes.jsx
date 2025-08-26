import React, { useEffect, useState } from 'react'
import { api } from '../api'

export default function Notes() {
  const token = localStorage.getItem('token')
  const [notes, setNotes] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState(null)

  async function load() {
    try {
      const data = await api('/notes', { token })
      setNotes(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => { load() }, [])

  async function addNote(e) {
    e.preventDefault()
    setError(null)
    const newNote = await api('/notes', { method: 'POST', body: { title, content }, token })
    setTitle(''); setContent('')
    setNotes([newNote, ...notes])
  }

  async function saveNote(note) {
    try {
      const payload = { title: note.title, content: note.content, version: note.version }
      const updated = await api(`/notes/${note.id}`, { method: 'PUT', body: payload, token })
      setNotes(notes.map(n => n.id === updated.id ? updated : n))
    } catch (err) {
      alert(err.message)
      await load()
    }
  }

  async function deleteNote(id) {
    await api(`/notes/${id}`, { method: 'DELETE', token })
    setNotes(notes.filter(n => n.id !== id))
  }

  return (
    <div>
      <form onSubmit={addNote} style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} required />
        <button type="submit">Add Note</button>
      </form>

      {error && <div style={{ color: 'red' }}>{error}</div>}

      <ul style={{ display: 'grid', gap: 12, padding: 0, listStyle: 'none' }}>
        {notes.map(note => (
          <li key={note.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
            <input
              style={{ fontSize: 18, width: '100%', marginBottom: 8 }}
              value={note.title}
              onChange={e => setNotes(notes.map(n => n.id === note.id ? { ...n, title: e.target.value } : n))}
            />
            <textarea
              style={{ width: '100%', minHeight: 80 }}
              value={note.content}
              onChange={e => setNotes(notes.map(n => n.id === note.id ? { ...n, content: e.target.value } : n))}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              {/* <button onClick={() => saveNote(note)}>Save</button> */}
              <button onClick={() => deleteNote(note.id)}>Delete</button>
              <span style={{ marginLeft: 'auto', fontSize: 12, opacity: 0.7 }}>v{note.version}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
