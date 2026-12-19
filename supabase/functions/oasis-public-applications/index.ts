import { withSupabase } from "npm:@supabase/server";
const APP_ORIGIN="https://moyses21marks-bit.github.io";
const cors={"Access-Control-Allow-Origin":APP_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json","Cache-Control":"no-store"}});
const json=(x:any)=>typeof x==="object"&&x!==null;
const handler=withSupabase({auth:["user","none"]},async(req:Request,ctx)=>{
 const origin=req.headers.get("Origin");
 if(origin&&origin!==APP_ORIGIN)return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
  const admin=ctx.supabaseAdmin;
  const body=await req.json().catch(()=>null);if(!json(body))return reply({error:"Invalid request"},400);
  if(body.action==="submit"){
   const full_name=String(body.full_name||"").trim(),phone=String(body.phone||"").trim(),email=String(body.email||"").trim().toLowerCase(),document_number=String(body.document_number||"").trim(),address=String(body.address||"").trim(),notes=String(body.notes||"").trim(),birth_date=String(body.birth_date||""),course_id=String(body.course_id||""),guardian_name=String(body.guardian_name||"").trim(),guardian_relationship=String(body.guardian_relationship||"").trim(),has_special_needs=body.has_special_needs===true,special_needs_details=String(body.special_needs_details||"").trim(),special_needs_consent=body.special_needs_consent===true;
   if(full_name.length<3||full_name.length>140||phone.length<8||phone.length>30||!/^\+?[0-9() .-]{8,30}$/.test(phone)||email.length>180||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||document_number.length>40||address.length>300||notes.length>1000||!birth_date||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(birth_date))return reply({error:"Informe nome, telefone e data de nascimento válidos; confira os demais campos."},400);
   if(course_id&&!/^[0-9a-f-]{36}$/i.test(course_id))return reply({error:"Curso inválido."},400);
   if(has_special_needs&&(!special_needs_details||special_needs_details.length>1000||!special_needs_consent))return reply({error:"Descreva o apoio necessário e autorize o registro dessas informações."},400);
   if(body.privacy_notice_accepted!==true||body.privacy_notice_version!=="1.0")return reply({error:"Leia e confirme o Aviso de Privacidade antes de enviar a pré-inscrição."},400);
   let minor=false;if(birth_date){const dob=new Date(birth_date+"T00:00:00Z");if(Number.isNaN(dob.getTime())||dob.toISOString().slice(0,10)!==birth_date)return reply({error:"Data de nascimento inválida."},400);const now=new Date();let age=now.getUTCFullYear()-dob.getUTCFullYear();const beforeBirthday=now.getUTCMonth()<dob.getUTCMonth()||(now.getUTCMonth()===dob.getUTCMonth()&&now.getUTCDate()<dob.getUTCDate());if(beforeBirthday)age--;minor=age<18;}
   if(minor&&(!guardian_name||guardian_name.length<3||guardian_name.length>140||guardian_relationship.length<3||guardian_relationship.length>60||body.guardian_consent!==true))return reply({error:"Para candidatos menores de 18 anos, informe o responsável legal e confirme o consentimento específico."},400);
   if(course_id){const {data,error}=await admin.from("courses").select("id").eq("id",course_id).maybeSingle();if(error||!data)return reply({error:"Curso não encontrado."},400);}
   const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
   const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(ip+":"+(Deno.env.get("RATE_LIMIT_SALT")||url)));
   const ipHash=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
   const {data:allowed,error:rateError}=await admin.rpc("consume_public_application_rate_limit",{p_ip_hash:ipHash});
   if(rateError)throw rateError;if(allowed!==true)return reply({error:"Limite temporário de inscrições atingido. Tente novamente mais tarde."},429);

   const consentAt=new Date().toISOString();const {data:app,error}=await admin.from("applications").insert({full_name,phone,email:email||null,document_number:document_number||null,birth_date:birth_date||null,address:address||null,notes:notes||null,course_id:course_id||null,status:"pendente",privacy_notice_version:"1.0",privacy_notice_accepted_at:consentAt,has_special_needs,special_needs_details:has_special_needs?special_needs_details:null,special_needs_consent_at:has_special_needs?consentAt:null,guardian_name:minor?guardian_name:null,guardian_relationship:minor?guardian_relationship:null,guardian_consent_at:minor?consentAt:null}).select("id").single();
   if(error)throw error;
   const docs=Array.isArray(body.documents)?body.documents:[];if(docs.length>8){await admin.from("applications").delete().eq("id",app.id);return reply({error:"Máximo de 8 documentos."},400);}
   for(const d of docs){
    if(!json(d)||typeof d.base64!=="string"||d.base64.length>11_200_000){await admin.from("applications").delete().eq("id",app.id);return reply({error:"Documento inválido ou muito grande."},400);}
    const allowed=["application/pdf","image/jpeg","image/png"];if(!allowed.includes(d.mime_type)||!Number.isInteger(d.size)||d.size<1||d.size>8*1024*1024){await admin.from("applications").delete().eq("id",app.id);return reply({error:"Formato ou tamanho de documento não permitido."},400);}
    const raw=atob(d.base64),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));if(bytes.length!==d.size){await admin.from("applications").delete().eq("id",app.id);return reply({error:"Arquivo inconsistente."},400);}
    const sig=Array.from(bytes.slice(0,8));const valid=d.mime_type==="application/pdf"?String.fromCharCode(...sig.slice(0,4))==="%PDF":d.mime_type==="image/png"?sig.join(",")==="137,80,78,71,13,10,26,10":sig[0]===255&&sig[1]===216&&sig[2]===255;
    if(!valid){await admin.from("applications").delete().eq("id",app.id);return reply({error:"O conteúdo do arquivo não corresponde ao formato informado."},400);}
    const path=app.id+"/"+crypto.randomUUID(),{error:upErr}=await admin.storage.from("oasis-application-documents").upload(path,bytes,{contentType:d.mime_type,upsert:false});
    if(upErr){await admin.from("applications").delete().eq("id",app.id);throw upErr;}
    const {error:docErr}=await admin.from("application_documents").insert({application_id:app.id,document_type:String(d.document_type||"Documento").slice(0,60),file_name:String(d.file_name||"arquivo").slice(0,180),mime_type:d.mime_type,file_size_bytes:d.size,storage_path:path});
    if(docErr){await admin.storage.from("oasis-application-documents").remove([path]);await admin.from("applications").delete().eq("id",app.id);throw docErr;}
   }
   return reply({success:true,protocol:app.id});
  }
  if(ctx.authMode!=="user")return reply({error:"Authentication required"},401);
  const user=ctx.supabase,actorId=String(ctx.userClaims?.id||"");if(!actorId)return reply({error:"Invalid session"},401);
  const {data:p}=await user.from("profiles").select("role,active").eq("id",actorId).single();if(!p?.active||!["administrador","secretaria"].includes(p.role))return reply({error:"Not authorized"},403);
  if(body.action==="list"){const {data,error}=await user.from("applications").select("*,courses(name),application_documents(id,document_type,file_name,mime_type,file_size_bytes,storage_path,created_at)").order("created_at",{ascending:false});if(error)throw error;return reply({applications:data});}
  if(body.action==="review"){
   if(p.role!=="administrador")return reply({error:"Administrator only"},403);
   const id=String(body.id||""),status=String(body.status||"");if(!/^[0-9a-f-]{36}$/i.test(id)||!["correcao_solicitada","aprovada","rejeitada"].includes(status))return reply({error:"Invalid review"},400);
   const patch:any={status,admin_note:String(body.admin_note||"").slice(0,1000),reviewed_at:new Date().toISOString(),reviewed_by:actorId};
   if(status==="aprovada"){
    const {data:a,error:ae}=await user.from("applications").select("*").eq("id",id).single();if(ae)throw ae;
    if(a.converted_student_id)return reply({error:"Inscrição já convertida."},409);
    const {data:s,error:se}=await user.from("students").insert({full_name:a.full_name,document_number:a.document_number,birth_date:a.birth_date,phone:a.phone,email:a.email,address:a.address,course_id:a.course_id,observations:a.notes}).select("id").single();if(se)throw se;
    if(a.has_special_needs===true){const {error:supportError}=await admin.from("student_support_needs").insert({student_id:s.id,student_name:a.full_name,details:a.special_needs_details,consent_at:a.special_needs_consent_at||new Date().toISOString(),recorded_by:actorId});if(supportError){await user.from("students").delete().eq("id",s.id);throw supportError;}}
    patch.converted_student_id=s.id;
   }
   const {error}=await user.from("applications").update(patch).eq("id",id);if(error)throw error;
   return reply({success:true});
  }
  if(body.action==="document_url"){
   const id=String(body.id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return reply({error:"Invalid document"},400);
   const {data:d,error}=await user.from("application_documents").select("storage_path").eq("id",id).single();if(error)throw error;
   const {data:s,error:se}=await admin.storage.from("oasis-application-documents").createSignedUrl(d.storage_path,90);if(se)throw se;return reply({url:s.signedUrl});
  }
  return reply({error:"Unknown action"},400);
 }catch(e){return reply({error:e instanceof Error?e.message:"Unexpected error"},500)}
});
Deno.serve((req:Request)=>req.method==="OPTIONS"?new Response("ok",{headers:cors}):handler(req));