import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {normalizeMeta} from '../lib/ads-core.mjs';
import * as core from '../lib/ads-core.mjs';
const require=createRequire(import.meta.url);
function load(rel,extra={}){
 const code=ts.transpileModule(fs.readFileSync(new URL('../'+rel,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const context={exports:{},Request,Response,URL,URLSearchParams,AbortSignal,Buffer,console,process:{env:{}},require:n=>n==='node:crypto'?require(n):{},...extra};
 vm.runInNewContext(code,context);return context.exports;
}
test('overlapping Meta purchase categories count the purchase once',()=>{
 const row=normalizeMeta([{actions:[{action_type:'purchase',value:'2'},{action_type:'omni_purchase',value:'2'},{action_type:'offsite_conversion.fb_pixel_purchase',value:'2'}],action_values:[{action_type:'purchase',value:'100'},{action_type:'omni_purchase',value:'100'},{action_type:'offsite_conversion.fb_pixel_purchase',value:'100'}]}])[0];
 assert.equal(row.conversions,2);assert.equal(row.revenue,100);
});
test('zero purchases stay zero when a purchase category is present',()=>{
 const row=normalizeMeta([{actions:[{action_type:'purchase',value:'0'},{action_type:'lead',value:'5'}]}])[0];
 assert.equal(row.conversions,0);
});
test('Google report fetch includes subsequent result pages',async()=>{
 const seen=[];
 const api=load('lib/ad-platforms.ts',{process:{env:{GOOGLE_CLIENT_ID:'test',GOOGLE_CLIENT_SECRET:'test',GOOGLE_DEVELOPER_TOKEN:'test'}},require:n=>n==='node:crypto'?require(n):n==='@/lib/ads-core.mjs'?core:{getConnection:async()=>({credentials:{refreshToken:'test'}})},fetch:async(url,init)=>{
  if(url.includes('oauth2'))return Response.json({access_token:'test'});
  const body=JSON.parse(init.body);seen.push(body.pageToken);
  return Response.json(body.pageToken?{results:[{campaign:{name:'second'}}]}:{results:[{campaign:{name:'first'}}],nextPageToken:'next'});
 }});
 const rows=await api.fetchReport('user-a','google',{accountId:'1234567890',startDate:'2026-01-01',endDate:'2026-01-02'});
 assert.deepEqual(seen,[undefined,'next']);assert.deepEqual(Array.from(rows,r=>r.campaign),['first','second']);
});
test('anonymous requests do not initialize an unconfigured auth provider',async()=>{
 let touched=false;
 const api=load('lib/connections.ts',{require:n=>n==='node:crypto'?require(n):n==='next/headers'?{headers:async()=>new Headers(),cookies:async()=>({})}:n==='@/lib/ads-core.mjs'?core:n==='@/lib/db'?{pool:{}}:n==='@/lib/auth'?{get auth(){touched=true;throw Error('unconfigured auth');}}:{}});
 assert.equal(await api.currentUser(),null);assert.equal(touched,false);
});
