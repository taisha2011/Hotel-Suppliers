'use client';
import {useState,type FormEvent} from 'react';
import {useLocale} from 'next-intl';
import {ArrowUpRight,CheckCircle2} from 'lucide-react';
import {site} from '@/lib/site';

export function CabinInquiryForm(){
  const locale=useLocale();
  const[busy,setBusy]=useState(false),[reference,setReference]=useState(''),[error,setError]=useState('');
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setError('');
    const form=event.currentTarget;const data=new FormData(form);
    data.set('locale',locale);data.set('buyerType','Resort / Hospitality Developer');data.set('productCategory','Glamping Cabins');data.set('source','cabins');data.set('customLogo','Not specified');data.set('privateLabel','Not specified');
    const summary=[`Cabin model(s): ${String(data.get('cabinModels')||'Not selected')}`,`Project setting: ${String(data.get('projectType')||'Not specified')}`,`Target opening: ${String(data.get('targetTiming')||'Not specified')}`,String(data.get('notes')||'')].filter(Boolean).join('\n');
    data.set('notes',summary);data.set('estimatedQuantity',String(data.get('quantity')||''));data.set('destination',String(data.get('destination')||''));
    try{const response=await fetch('/api/inquiries',{method:'POST',body:data});const payload=await response.json() as{reference?:string;error?:string};if(!response.ok)throw new Error(payload.error||'Your inquiry could not be submitted. Please try again.');setReference(payload.reference||'Received');form.reset();}
    catch(reason){setError(reason instanceof Error?reason.message:'Your inquiry could not be submitted. Please try again.');}
    finally{setBusy(false);}
  }
  if(reference)return <div className="cabin-success" role="status"><CheckCircle2 size={34}/><p className="eyebrow">INQUIRY RECEIVED · {reference}</p><h3>Thank you. We have your project details.</h3><p>Our team will review your location, model and project requirements before replying.</p><a href={`mailto:${site.email}`}>{site.email}</a></div>;
  return <form className="cabin-form" onSubmit={submit}>
    <div className="honeypot" aria-hidden="true"><label>Website<input name="website_confirm" tabIndex={-1} autoComplete="off"/></label></div>
    <label>Full name *<input name="name" autoComplete="name" required maxLength={120}/></label>
    <label>Business email *<input name="email" type="email" autoComplete="email" required maxLength={200}/></label>
    <label>Company / project *<input name="company" autoComplete="organization" required maxLength={200}/></label>
    <label>Country / project location *<input name="destination" autoComplete="country-name" required maxLength={250} placeholder="Country, city or site"/></label>
    <label>Cabin model(s)<select name="cabinModels" defaultValue=""><option value="">Select model(s)</option><option>X7</option><option>X5</option><option>Y7</option><option>Y5</option><option>Y3</option><option>Not sure yet</option></select></label>
    <label>Project setting<input name="projectType" maxLength={160} placeholder="Desert retreat, coastal resort, eco-lodge…"/></label>
    <label>Estimated quantity *<input name="quantity" required maxLength={100} placeholder="e.g. 6 cabins"/></label>
    <label>Target opening / purchase timing *<select name="targetTiming" required defaultValue=""><option value="">Select timing</option><option>Immediately</option><option>Within 3 months</option><option>3–6 months</option><option>6–12 months</option><option>Planning stage</option></select></label>
    <label className="cabin-form-full">Project details<textarea name="notes" rows={4} maxLength={5000} placeholder="Tell us about the site, guest experience and any fit-out requirements."/></label>
    {error&&<p className="cabin-form-error" role="alert">{error}</p>}
    <button className="button cabin-form-full" type="submit" disabled={busy}>{busy?'Sending…':'Send project inquiry'}<ArrowUpRight size={18}/></button>
    <p className="cabin-form-note">Your details will be sent to {site.email} for a project follow-up.</p>
  </form>;
}
