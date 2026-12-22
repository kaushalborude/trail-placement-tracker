import React, {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {stages,visible,validate} from '../core.js'
import './style.css'

async function request(method='GET', id='', body) {
  const response = await fetch('/api/applications'+(id ? '/'+id : ''), {
    method, headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  })
  if (response.status === 204) return
  const data = await response.json()
  if (!response.ok) throw Object.assign(Error(data.error), {status:response.status})
  return data
}

function App() {
  const [items,setItems] = useState(null)
  const [stage,filter] = useState('')
  const [query,search] = useState('')
  const [draft,edit] = useState(null)
  const [notice,notify] = useState('')
  const dialog = React.useRef(null)
  const trigger = React.useRef(null)
  const addButton = React.useRef(null)
  const editing = Boolean(draft)
  function openEditor(event, item) {
    trigger.current = event.currentTarget
    edit(item)
  }
  React.useLayoutEffect(() => {
    if (!editing && trigger.current) {
      const target = trigger.current.isConnected ? trigger.current : addButton.current
      target?.focus()
      trigger.current = null
    }
  }, [editing])
  React.useLayoutEffect(() => {
    if (!editing) return
    notify('')
    const modal = dialog.current
    modal.showModal()
    return () => modal.close()
  }, [editing])
  const [error,report] = useState('')
  const [busy,lock] = useState(false)
  useEffect(() => { request().then(setItems).catch(e => report(e.message)) }, [])
  const rows = visible(items || [],stage,query)
  const today = new Date()
  const localDay = new Date(today - today.getTimezoneOffset()*60000).toISOString().slice(0,10)

  async function save(remove=false) {
    lock(true)
    report('')
    try {
      const id = draft._id
      const saved = await request(remove ? 'DELETE' : id ? 'PUT' : 'POST',id,
        remove ? undefined : validate(draft))
      const rest = items.filter(x => x._id !== id)
      setItems(remove ? rest : [saved,...rest])
      if (!remove) {filter(''); search('')}
      edit(null)
    } catch(e) {
      if (e.status === 404 && draft._id) {
        setItems(rows => rows.filter(row => row._id !== draft._id))
        edit(null)
        notify('This application was already deleted. The list has been updated.')
      } else report(e.message)
    }
    finally { lock(false) }
  }

  return <main>
    <header><strong><i>↗</i> Trail</strong> Placement tracker</header>
    <section><h1>Applications</h1>
      <button ref={addButton} className="primary" disabled={!items} onClick={e=>openEditor(e,{company:'',role:'',stage:stage || stages[0],followUp:''})}>+ Add application</button>
    </section>
    {!items ? <p>{error || 'Loading…'} {error && <button onClick={()=>location.reload()}>Retry</button>}</p> : <>
      <nav>{['',...stages].map(s=><button key={s} aria-pressed={stage===s} onClick={()=>filter(s)}>
        {s || 'All'} <b>{items.filter(x=>!s || x.stage===s).length}</b></button>)}</nav>
      <section><input type="search" aria-label="Search applications" placeholder="Search company or role" value={query} onChange={e=>search(e.target.value)}/>
        <small>Earliest follow-up first</small></section>
      <div role="status">{notice}</div>
      <article>
        {rows.map(x=><button className="row" key={x._id} onClick={e=>openEditor(e,x)}>
          <i>{x.company[0].toUpperCase()}</i>
          <span><strong>{x.company}</strong><small>{x.role}</small></span>
          <em className={x.stage}>{x.stage}</em>
          <small className={x.followUp && x.followUp < localDay ? 'late':''}>
            {!x.followUp ? 'No follow-up' : x.followUp===localDay ? 'Due today' :
              (x.followUp < localDay ? 'Overdue · ' : '') + new Date(x.followUp+'T12:00').toLocaleDateString('en-GB',{dateStyle:'medium'})}
          </small><span className="arrow" aria-hidden="true">›</span></button>)}
        {!rows.length && <p>{items.length ? 'No matches. Try another stage or search.' : 'Add your first application to start tracking follow-ups.'}</p>}
      </article>
    </>}
    {draft && <dialog ref={dialog} aria-labelledby="editor-title" onCancel={e=>{e.preventDefault();if(!busy){edit(null);report('')}}}>
      <form onSubmit={e=>{e.preventDefault();save()}}>
        <h2 id="editor-title">{draft._id ? 'Edit' : 'New'} application</h2>
        {Object.entries({company:'Company',role:'Role',stage:'Stage',followUp:'Follow-up date (optional)'}).map(([key,label])=>{
          if(key==='followUp' && draft.stage==='Closed') return null
          const props={value:draft[key],onChange:e=>edit({...draft,[key]:e.target.value}),disabled:busy}
          return <label key={key}>{label}
            {key==='stage' ? <select {...props}>{stages.map(s=><option key={s}>{s}</option>)}</select> :
              <input {...props} type={key==='followUp'?'date':'text'} required={key!=='followUp'} maxLength={80}/>}
          </label>
        })}
        {draft.stage==='Closed' && <small>Closing clears the follow-up date.</small>}
        {error && <p role="alert">{error}</p>}
        <footer>
          {draft._id && <button className="late" type="button" disabled={busy} onClick={()=>{if(confirm('Delete this application?')) save(true)}}>Delete</button>}
          <button type="button" disabled={busy} onClick={()=>{edit(null);report('')}}>Cancel</button>
          <button className="primary" disabled={busy}>Save</button>
        </footer>
      </form>
    </dialog>}
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
