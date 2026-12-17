const DB={T:['petrol_entries','work_entries'],busy:false,
uid:localStorage.mdr_uid||'local',
sb:CFG.url&&window.supabase?supabase.createClient(CFG.url,CFG.key):null,
key(t,u=this.uid){return `mdr_${u}_${t}`},
raw(t,u){return JSON.parse(localStorage.getItem(this.key(t,u))||'[]')},
list(t){return this.raw(t).filter(r=>!r.deleted)},
put(t,r){const a=this.raw(t),i=a.findIndex(x=>x.id===r.id);i<0?a.push(r):a[i]=r;localStorage.setItem(this.key(t),JSON.stringify(a))},
save(t,d,id){const old=this.raw(t).find(x=>x.id===id),now=new Date().toISOString();this.put(t,{created_at:now,deleted:false,...old,...d,id:id||crypto.randomUUID(),updated_at:now,dirty:true});this.sync()},
remove(t,id){this.save(t,{deleted:true},id)},
pending(){return this.T.flatMap(t=>this.raw(t)).filter(r=>r.dirty).length},
async sync(){if(this.busy||!this.sb||this.uid==='local'||!navigator.onLine)return;this.busy=true;const u=this.uid,ms=s=>Date.parse(s||0);
try{const{data:{session}}=await this.sb.auth.getSession();if(session?.user.id!==u)return;
for(const t of this.T){let rem=[];for(let f=0;;f+=1000){const{data,error}=await this.sb.from(t).select('*').order('id').range(f,f+999);if(error)throw error;rem.push(...data);if(data.length<1000)break}
if(this.uid!==u)return;const map=new Map(rem.map(r=>[r.id,r]));
for(const l of this.raw(t).filter(r=>r.dirty)){const r=map.get(l.id);
if(r&&ms(r.updated_at)!==ms(l.base)&&ms(r.updated_at)!==ms(l.updated_at)){/* changed elsewhere: keep both */if(!l.deleted)this.put(t,{...l,id:crypto.randomUUID(),base:null});this.put(t,{...r,base:r.updated_at});continue}
const{dirty,base,...row}=l;row.user_id=u;const{error}=await this.sb.from(t).upsert(row);if(error)throw error;if(this.uid!==u)return;
const cur=this.raw(t).find(x=>x.id===l.id);this.put(t,{...cur,base:l.updated_at,dirty:cur.updated_at!==l.updated_at});map.delete(l.id)}
const dirty=new Set(this.raw(t).filter(r=>r.dirty).map(r=>r.id));
for(const r of map.values())if(!dirty.has(r.id))this.put(t,{...r,base:r.updated_at,dirty:false})}
dispatchEvent(new Event('synced'))}catch(e){toast('Cloud sync failed. Data is kept on this device: '+e.message,1)}finally{this.busy=false}},
async login(email,password,signup){const{data,error}=await this.sb.auth[signup?'signUp':'signInWithPassword']({email,password});if(error)throw error;if(!data.session)throw Error('Confirm your email, then sign in');
const u=data.user.id;for(const t of this.T){const m=new Map(this.raw(t,u).map(r=>[r.id,r]));this.raw(t,'local').forEach(r=>m.set(r.id,{...r,dirty:true}));localStorage.setItem(this.key(t,u),JSON.stringify([...m.values()]));localStorage.removeItem(this.key(t,'local'))}
localStorage.mdr_uid=u;location.reload()},
async logout(){await this.sync();await this.sb.auth.signOut({scope:'local'});localStorage.removeItem('mdr_uid');location.reload()}};
