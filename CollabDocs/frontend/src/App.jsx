import React, { useEffect, useRef, useState } from 'react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import QuillCursors from 'quill-cursors'
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { QuillBinding } from 'y-quill'
// register cursors module
Quill.register('modules/cursors', QuillCursors)
export default function App() {
  const editorRef = useRef(null)
  const [docId, setDocId] = useState('demo-doc') // simple doc id; change to test
  const [connected, setConnected] = useState(false)
  useEffect(() => {
    // create Quill
    const quill = new Quill(editorRef.current, {
      theme: 'snow',
      modules: {
        toolbar: [
          ['bold', 'italic'],
          ['link', 'blockquote'],
          // list controls must be inside an array group
          [{ list: 'ordered' }, { list: 'bullet' }]
        ],
        cursors: true,
        history: { userOnly: true }
      }
    })
    // create Yjs doc
    const ydoc = new Y.Doc()
    // create websocket provider
    const provider = new WebsocketProvider('ws://localhost:1234/yjs', docId, ydoc)
    const ytext = ydoc.getText('quill')
    // bind Quill to Yjs
    const binding = new QuillBinding(ytext, quill, provider.awareness)
    const userName = `User-${Math.floor(Math.random()*1000)}`
    const color = '#' + Math.floor(Math.random()*0xffffff).toString(16).padStart(6,'0')
    provider.awareness.setLocalStateField('user', { name: userName, color })
        provider.on('status', event => {
      console.log('y-websocket status', event.status) // connected / disconnected
      setConnected(event.status === 'connected')
    })
    // clean up on unmount
    return () => {
      binding.destroy()   
      provider.destroy()
      ydoc.destroy() 
    }
  }, [docId])
    return (
    <div style={{padding:20}}>
      <div style={{display:'flex', gap:10, marginBottom:8, alignItems:'center'}}>
        <strong>Doc ID:</strong>
        <input value={docId} onChange={e=>setDocId(e.target.value)} />
        <div style={{marginLeft:'auto'}}>
          <span style={{marginRight:8}}>{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>
      <div ref={editorRef} style={{height: '60vh', background:'#fff'}} />
      <p style={{marginTop:10, color:'#666'}}>Open the same Doc ID in another tab to collaborate.</p>
    </div>
  )
}

