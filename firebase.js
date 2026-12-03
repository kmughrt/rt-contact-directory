import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {initializeAppCheck, ReCaptchaEnterpriseProvider} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,collection,doc,onSnapshot,addDoc,runTransaction,serverTimestamp,query,where,getDocs} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const config={apiKey:'AIzaSyDgoOX0mEN6tLvpy_VBUYKf1AmsQrNYN2w',authDomain:'rt-contact-directory.firebaseapp.com',projectId:'rt-contact-directory',storageBucket:'rt-contact-directory.firebasestorage.app',messagingSenderId:'412796664178',appId:'1:412796664178:web:ea03389401769337bdc5eb'};
const ADMIN='HXJYe3fueEgVqyzUIebPnnjebWe2';
const app=initializeApp(config);
const appCheck=initializeAppCheck(app,{
 provider:new ReCaptchaEnterpriseProvider('6LfA4T0uAAAAAAoxzVAlVA7_xGZzzmUF-_S4OIQc'),
 isTokenAutoRefreshEnabled:true
});
const auth=getAuth(app),db=getFirestore(app);
const ref=(c,id)=>doc(db,c,id), col=c=>collection(db,c), date=()=>new Date().toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'});
const assertAdmin=()=>{if(auth.currentUser?.uid!==ADMIN)throw Error('沒有管理權限')};
const normalize=s=>s.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const companyKey=async (category,company)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(category+'|'+normalize(company))))).map(x=>x.toString(16).padStart(2,'0')).join('');
const clean=(r)=>{const o={};for(const k of ['company','category','service','region','emergency','note','purpose'])o[k]=String(r[k]??'').trim();o.contacts=r.contacts.map(c=>Object.fromEntries(['name','role','mobile','phone','email','lineId','lineUrl'].map(k=>[k,String(c[k]??'').trim()])));if(!['藥品','醫療儀器','居護所'].includes(o.category)||!o.company||o.company.length>200||!o.contacts.length||o.contacts.length>20||o.contacts.some(c=>!c.name||!(c.phone||c.mobile)))throw Error('資料欄位不完整');return o};
let unsubs=[];
const api={
 start(cb){let cache={};const emit=()=>cb.privateData(Object.values(cache).flat());const watch=(c,fn)=>onSnapshot(col(c),s=>fn(s.docs.map(d=>({...d.data(),id:d.id}))),cb.error);if(PAGE==='vendor')watch('publicCompanies',cb.publicData);
 onAuthStateChanged(auth,u=>{unsubs.forEach(f=>f());unsubs=[];cache={};emit();const ok=u?.uid===ADMIN;cb.auth(ok);if(ok&&PAGE!=='vendor'){for(const c of (PAGE==='admin'?['companies','submissions','history']:['companies','submissions'])){if(PAGE==='lookup'&&c==='submissions'){unsubs.push(onSnapshot(query(col(c),where('status','==','待審核')),s=>{cache[c]=s.docs.map(d=>({id:d.id,status:'待審核',contacts:[]}));emit()},cb.error));continue}unsubs.push(watch(c,r=>{cache[c]=r;emit()}))}}},cb.error)},
 async login(email,password){const r=await signInWithEmailAndPassword(auth,email,password);if(r.user.uid!==ADMIN){await signOut(auth);throw Error('未授權帳號')}},logout:()=>signOut(auth),
 async submit(r){const o=clean(r);if(!['更新資料','建立新資料'].includes(o.purpose))throw Error('登記方式錯誤');await addDoc(col('submissions'),{...o,targetId:r.targetId||null,status:'待審核',date:date(),createdAt:serverTimestamp()})},
 async approve(id){assertAdmin();const sref=ref('submissions',id);await runTransaction(db,async tx=>{const snap=await tx.get(sref);if(!snap.exists())throw Error('申請已處理');const r=snap.data();if(r.status!=='待審核')throw Error('申請已處理');const o=clean(r);const key=await companyKey(o.category,o.company);const cid=o.purpose==='更新資料'?r.targetId:key;if(!cid||!/^([a-zA-Z0-9_-]+)$/.test(cid))throw Error('公司編號錯誤');const cr=ref('companies',cid),old=await tx.get(cr);if(o.purpose==='更新資料'){if(!old.exists()||old.data().category!==o.category||old.data().company!==o.company)throw Error('找不到相符的正式公司資料');}else if(o.purpose==='建立新資料'){if(old.exists())throw Error('公司已存在，請使用更新資料');}else throw Error('未知登記方式');if(old.exists())tx.set(doc(col('history')),{...old.data(),status:'歷史資料',companyId:cid,archivedAt:serverTimestamp()});tx.set(cr,{...o,status:'已審核',date:date(),updatedAt:serverTimestamp()});tx.set(ref('publicCompanies',cid),{company:o.company,category:o.category});tx.delete(sref)})},
 async remove(id,status){assertAdmin();await runTransaction(db,async tx=>{const c=status==='待審核'?'submissions':status==='歷史資料'?'history':'companies';const d=ref(c,id),s=await tx.get(d);if(!s.exists())return;if(c==='companies'){tx.set(doc(col('history')),{...s.data(),status:'歷史資料',companyId:id,archivedAt:serverTimestamp()});tx.delete(ref('publicCompanies',id))}tx.delete(d)})},
 async edit(id,patch){assertAdmin();await runTransaction(db,async tx=>{const d=ref('companies',id),s=await tx.get(d);if(!s.exists())throw Error('公司已不存在');const o=clean({...s.data(),...patch});tx.set(doc(col('history')),{...s.data(),status:'歷史資料',companyId:id,archivedAt:serverTimestamp()});tx.set(d,{...o,status:'已審核',date:date(),updatedAt:serverTimestamp()})})}
};
startCloud(api);
