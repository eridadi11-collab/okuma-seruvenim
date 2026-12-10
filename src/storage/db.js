import {DEFAULT_SETTINGS} from '../engines/registry.js';
export const VERSION=1;
export function freshState(){return {version:VERSION,activeId:null,profiles:[],packages:[],parentPin:null}}
export function migrate(s){if(!s)return freshState();if(s.version!==VERSION)throw Error('Veri sürümü desteklenmiyor.');return {parentPin:null,...s,profiles:s.profiles.map(p=>({...p,completedSessions:Array.isArray(p.completedSessions)?p.completedSessions:[],dismissedNotificationIds:Array.isArray(p.dismissedNotificationIds)?p.dismissedNotificationIds:[],settings:{...DEFAULT_SETTINGS,...p.settings}}))}}
let db;
async function openDB(){if(db)return db;db=await new Promise((resolve,reject)=>{const r=indexedDB.open('okuma-seruvenim',1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return db}
export async function readState(){const d=await openDB();return new Promise((res,rej)=>{const r=d.transaction('state','readonly').objectStore('state').get('app');r.onsuccess=()=>{try{res(migrate(r.result))}catch(e){rej(e)}};r.onerror=()=>rej(r.error)})}
export async function writeState(s){const d=await openDB();return new Promise((res,rej)=>{const t=d.transaction('state','readwrite');t.objectStore('state').put(s,'app');t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
export function newProfile(name){return {id:globalThis.crypto?.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,"0")).join(""),name:name.trim().slice(0,40),grade:2,createdAt:new Date().toISOString(),settings:{...DEFAULT_SETTINGS},events:[],completedSessions:[],dismissedNotificationIds:[]}}
