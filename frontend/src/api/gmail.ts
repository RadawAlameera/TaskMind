import type {RankedEmail} from "../types"

export const configured=Boolean(import.meta.env?.VITE_GOOGLE_CLIENT_ID?.trim())
const scope="https://www.googleapis.com/auth/gmail.metadata"
type OAuth={
 initTokenClient:(options:{client_id:string;scope:string;include_granted_scopes:boolean;callback:(r:{access_token?:string})=>void;error_callback:()=>void})=>{requestAccessToken:()=>void}
 revoke:(token:string,callback:()=>void)=>void
}
function oauth(){
 return (window.google?.accounts as {oauth2?:OAuth}|undefined)?.oauth2
}
export function prepareGmail(){
 if(!configured||oauth())return
 const id="google-identity-services-sdk"
 if(document.getElementById(id))return
 const script=document.createElement('script')
 script.id=id
 script.src='https://accounts.google.com/gsi/client'
 script.async=true
 script.onerror=()=>script.remove()
 document.head.append(script)
}
export async function connectGmail(){
 const google=oauth()
 if(!google){prepareGmail();throw new Error('Google bağlantısı hazır değil. Biraz sonra yeniden deneyin.')}
 const token=await new Promise<string>((resolve,reject)=>{
 const fail=()=>reject(new Error('Google izni alınamadı. Açılır pencereyi ve hesap izinlerini kontrol edin.'))
 google.initTokenClient({client_id:import.meta.env.VITE_GOOGLE_CLIENT_ID,scope,include_granted_scopes:false,
 callback:r=>r.access_token?resolve(r.access_token):fail(),error_callback:fail}).requestAccessToken()
 })
 const profile=await read<{emailAddress:string}>('profile',token)
 return {token,email:profile.emailAddress}
}
export function disconnectGmail(token:string){
 oauth()?.revoke(token,()=>{})
}
export class GmailError extends Error{
 status:number
 constructor(status:number){
 super(status===401?'Gmail oturumu sona erdi. Yeniden bağlanın.':status===403?'Gmail API iznini ve Google Cloud ayarlarını kontrol edin.':'Gmail iletileri alınamadı.')
 this.status=status
 }
}
async function read<T>(path:string,token:string):Promise<T>{
 const res=await fetch("https://gmail.googleapis.com/gmail/v1/users/me/"+path,{headers:{Authorization:"Bearer "+token},cache:"no-store"})
 if(!res.ok)throw new GmailError(res.status)
 return res.json()
}
type Envelope={id:string;threadId:string;labelIds:string[];internalDate:string;payload:{headers?:{name:string;value:string}[]}}
function rank(row:Envelope):RankedEmail{
 const header=(name:string)=>row.payload.headers?.find(h=>h.name.toLowerCase()===name)?.value||""
 const from=header('from')
 const fromEmail=from.match(/<?([^\s<>]+@[^\s<>]+)>?/)?.[1]||''
 const subject=header('subject')||'(Konusuz ileti)'
 const starred=row.labelIds.includes('STARRED')
 const unread=row.labelIds.includes('UNREAD')
 const important=row.labelIds.includes('IMPORTANT')
 const importanceScore=10+(important?45:0)+(starred?35:0)+(unread?10:0)
 return {id:row.id,threadId:row.threadId,subject,fromName:from.split('<')[0].replaceAll('"','').trim()||fromEmail,fromEmail,
 date:new Date(Number(row.internalDate)).toISOString(),snippet:'',unread,starred,importanceScore,
 tier:importanceScore>=80?'critical':importanceScore>=45?'high':unread?'normal':'low',
 reason:[important&&'Önemli',starred&&'Yıldızlı',unread&&'Okunmamış'].filter(Boolean).join(' · ')||'Gelen kutusu',
 suggestedTaskTitle:subject.slice(0,200),suggestedPriority:important||starred?'high':unread?'medium':'low',suggestedDueDate:null}
}
export async function importantEmails(token:string){
 const list=await read<{messages?:{id:string}[]}>('messages?labelIds=INBOX&maxResults=20',token)
 const rows:RankedEmail[]=[]
 const messages=list.messages||[]
 for(let i=0;i<messages.length;i+=5){
 const group=await Promise.all(messages.slice(i,i+5).map(m=>read<Envelope>('messages/'+encodeURIComponent(m.id)+'?format=metadata&metadataHeaders=Subject&metadataHeaders=From',token)))
 rows.push(...group.map(rank))
 }
 return rows.sort((a,b)=>b.importanceScore-a.importanceScore)
}
