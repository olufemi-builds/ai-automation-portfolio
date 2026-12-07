const $=id=>document.getElementById(id);
const KEY="customer-operations-project06-leads";
const currencyCodes=["NGN","USD","GBP","EUR","CAD","AUD","ZAR","GHS","KES"];
function migrateLead(lead){
  if(lead.budgetAmount!==undefined)return lead;
  const raw=String(lead.budget??"").trim();
  if(!raw||raw==="Not provided")return{...lead,budgetAmount:"",currency:lead.currency||"NGN"};
  const match=raw.match(/^\s*(₦|NGN|\$|USD|£|GBP|€|EUR|C\$|CAD|A\$|AUD|R|ZAR|GH₵|GHS|KSh|KES)?\s*([\d,]+(?:\.\d+)?)\s*$/i);
  if(!match)return{...lead,budgetAmount:"",budgetLegacy:raw,currency:lead.currency||"NGN"};
  const symbol=(match[1]||"").toUpperCase();
  const map={"₦":"NGN","NGN":"NGN","$":"USD","USD":"USD","£":"GBP","GBP":"GBP","€":"EUR","EUR":"EUR","C$":"CAD","CAD":"CAD","A$":"AUD","AUD":"AUD","R":"ZAR","ZAR":"ZAR","GH₵":"GHS","GHS":"GHS","KSH":"KES","KES":"KES"};
  return{...lead,budgetAmount:match[2].replace(/,/g,""),currency:map[symbol]||lead.currency||"NGN"};
}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"[]").map(migrateLead)}catch{return[]}}
let leads=load();
function save(){localStorage.setItem(KEY,JSON.stringify(leads))}
function classify(message,timeline,service){const text=message.toLowerCase();const urgent=timeline==="Urgent"||/urgent|asap|immediately|today|as soon as possible/.test(text);const intent=/price|pricing|quote|proposal|buy|purchase|ready to proceed/.test(text);return{priority:urgent?"High":intent?"Normal":"Normal",status:urgent?"Follow-up required":(!!service&&!!message.trim()?"Qualified":"New"),qualified:!!service&&!!message.trim()}}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dateLabel(value){return new Date(value).toLocaleDateString(undefined,{day:"2-digit",month:"short",year:"numeric"})}
function formatBudget(lead){if(lead.budgetLegacy)return lead.budgetLegacy;if(lead.budgetAmount===""||lead.budgetAmount==null)return"Not provided";try{return new Intl.NumberFormat(undefined,{style:"currency",currency:lead.currency||"NGN",maximumFractionDigits:2}).format(Number(lead.budgetAmount))+" ("+(lead.currency||"NGN")+")"}catch{return String(lead.budgetAmount)+" "+(lead.currency||"NGN")}}
function addLead(event){event.preventDefault();const name=$("customer-name").value.trim(),email=$("customer-email").value.trim(),service=$("service").value,message=$("message").value.trim(),timeline=$("timeline").value;const result=classify(message,timeline,service);const amount=$("budget").value.trim();const lead={id:Date.now().toString(),name,email,service,budgetAmount:amount,currency:$("currency").value,timeline:timeline||"Not specified",source:$("source").value,message,priority:result.priority,status:result.status,followup:result.status==="Follow-up required",createdAt:new Date().toISOString()};leads.unshift(lead);save();render();$("lead-form").reset();alert("Enquiry classified and saved. The lead is now available in the pipeline.");}
function statusOptions(current){return["New","Qualified","Contacted","Follow-up required","Won","Lost"].map(x=>'<option '+(x===current?"selected":"")+'>'+x+"</option>").join("")}
function row(lead,full){return '<tr><td><strong>'+escapeHtml(lead.name)+'</strong><br><span class="muted">'+escapeHtml(lead.email)+'</span></td><td>'+escapeHtml(lead.service)+(full?'<br><span class="muted">'+escapeHtml(lead.message.slice(0,65))+'</span>':"")+'</td>'+(full?'<td>'+escapeHtml(formatBudget(lead))+'</td>':"")+'<td>'+(full?'<select class="status-select" data-status="'+lead.id+'">'+statusOptions(lead.status)+'</select>':'<span class="priority">'+escapeHtml(lead.status)+'</span>')+'</td><td><span class="priority '+(lead.priority==="High"?"high":"normal")+'">'+escapeHtml(lead.priority)+'</span></td><td><span class="follow">'+(lead.followup||lead.status==="Follow-up required"?"Required":"Not flagged")+'</span></td>'+(full?'<td>'+dateLabel(lead.createdAt)+'</td>':"")+'</tr>'}
function render(){const qualified=leads.filter(x=>["Qualified","Contacted","Won"].includes(x.status)).length,follow=leads.filter(x=>x.followup||x.status==="Follow-up required").length,won=leads.filter(x=>x.status==="Won").length;$("metric-total").textContent=leads.length;$("metric-qualified").textContent=qualified;$("metric-followup").textContent=follow;$("metric-won").textContent=won;$("nav-total").textContent=leads.length;$("recent-rows").innerHTML=leads.length?leads.slice(0,5).map(x=>row(x,false)).join(""):'<tr><td colspan="5" class="empty">No enquiries yet. Add a sample enquiry above.</td></tr>';renderPipeline()}
function renderPipeline(){const q=($("search")?.value||"").toLowerCase();const filtered=leads.filter(x=>(x.name+" "+x.email+" "+x.service+" "+x.message).toLowerCase().includes(q));$("pipeline-rows").innerHTML=filtered.length?filtered.map(x=>row(x,true)).join(""):'<tr><td colspan="7" class="empty">No matching leads. Capture an enquiry or change your search.</td></tr>'}
function setView(view){const pipeline=view==="pipeline";$("overview-view").classList.toggle("hidden",pipeline);$("pipeline-view").classList.toggle("hidden",!pipeline);$("page-title").textContent=pipeline?"Lead pipeline":"Overview";document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.view===view))}
$("lead-form").addEventListener("submit",addLead);
document.querySelectorAll(".nav").forEach(x=>x.addEventListener("click",()=>setView(x.dataset.view)));
document.querySelectorAll("[data-goto]").forEach(x=>x.addEventListener("click",()=>setView(x.dataset.goto)));
$("search").addEventListener("input",renderPipeline);
$("pipeline-rows").addEventListener("change",event=>{const id=event.target.dataset.status;if(!id)return;const lead=leads.find(x=>x.id===id);if(lead){lead.status=event.target.value;lead.followup=lead.status==="Follow-up required";save();render()}});
$("export").addEventListener("click",()=>{const columns=["Name","Email","Service","Budget amount","Currency","Timeline","Source","Message","Status","Priority","Follow-up","Created"];const values=leads.map(x=>[x.name,x.email,x.service,x.budgetAmount??"",x.currency||"NGN",x.timeline,x.source,x.message,x.status,x.priority,x.followup?"Required":"No",x.createdAt]);const csv=[columns,...values].map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="customer-enquiry-leads.csv";a.click();URL.revokeObjectURL(url)});
$("reset").addEventListener("click",()=>{if(!confirm("Delete all Project 06 demo leads saved in this browser?"))return;leads=[];save();render()});
save();
render();