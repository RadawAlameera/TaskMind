import {useEffect,useRef,useState} from 'react'
import {Sparkles,ArrowUp,Loader2,X} from 'lucide-react'
import type {BoardDetail} from '../types'

type Props={board:BoardDetail|null,busy:boolean,onClose:()=>void,onAdd:(id:string,text:string)=>Promise<boolean>}
export function AiAgentDrawer({board,busy,onClose,onAdd}:Props){
 const dialog=useRef<HTMLDialogElement>(null)
 const [list,setList]=useState(board?.lists[0]?.id||'')
 const [text,setText]=useState('')
 const [message,setMessage]=useState('')
 useEffect(()=>{dialog.current?.showModal()},[])
 return <dialog ref={dialog} onCancel={onClose} aria-labelledby="assistant-label" className="office-drawer">
 <div className="flex items-center gap-3 border-b border-stone-200 p-5"><Sparkles className="text-violet-600" size={20}/><h2 className="tm-display text-xl flex-1" id="assistant-label">AI Asistan</h2><button aria-label="Kapat" onClick={onClose}><X size={19}/></button></div>
 <div className="p-6">
 <p className="text-xs font-semibold text-violet-700 mb-2">{board?.title}</p>
 <h3 className="tm-display text-2xl">Sırada ne var?</h3>
 {!board?.lists.length?<p className="my-4 text-sm">Başlamak için panonuza bir liste ekleyin.</p>:<form className="mt-3 space-y-5" onSubmit={async e=>{e.preventDefault();if(!text.trim()||busy)return;setMessage('');if(await onAdd(list,text.trim())){setMessage('Görev listeye eklendi.');setText('')}else setMessage('Görev eklenemedi. Gemini anahtarını ve bağlantıyı kontrol edin.')}}>
 <p className="text-sm text-stone-600 leading-relaxed">Görevi kendi cümlenizle yazın. Gemini başlık, tarih ve önceliği belirleyip seçtiğiniz listeye ekler.</p>
 <label className="block text-sm">Liste<select className="tm-input mt-2" value={list} onChange={e=>setList(e.target.value)}>{board.lists.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
 <label className="block text-sm">Görev<textarea className="tm-input mt-2" rows={5} maxLength={500} value={text} onChange={e=>setText(e.target.value)} placeholder="Cuma gününe kadar sunumu hazırla, acil"/></label>
 <button className="tm-btn-primary w-full" disabled={busy||!text.trim()}>{busy?<Loader2 className="animate-spin" size={17}/>:<ArrowUp size={17}/>}Gemini ile ekle</button>
 <p className="text-sm" role="status">{message}</p>
 </form>}</div></dialog>
}
