import { withSupabase } from "npm:@supabase/server";
const APP_ORIGIN="https://moyses21marks-bit.github.io";
const corsHeaders={"Access-Control-Allow-Origin":APP_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,"Content-Type":"application/json","Cache-Control":"no-store"}});
const allowedRoles=["administrador","secretaria","professor","coordenador","responsavel_sistema"] as const;
type AppRole=typeof allowedRoles[number];
const handler=withSupabase({auth:"user"},async(req:Request,ctx)=>{
 const origin=req.headers.get("Origin");
 if(origin&&origin!==APP_ORIGIN)return json({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 try{
  const userClient=ctx.supabase,admin=ctx.supabaseAdmin,actorId=String(ctx.userClaims?.id||"");
  if(!actorId)return json({error:"Authentication required"},401);
  const {data:actorProfile,error:profileError}=await userClient.from("profiles").select("role,active").eq("id",actorId).single();
  const isOwner=actorProfile?.role==="responsavel_sistema";
  if(profileError||!actorProfile?.active||!["administrador","responsavel_sistema"].includes(actorProfile.role))return json({error:"Administrator access required"},403);
  const body=await req.json().catch(()=>({})),action=String(body.action||"");
  const protectLastAdmin=async(targetId:string)=>{
   const {data:target}=await admin.from("profiles").select("role,active").eq("id",targetId).maybeSingle();
   if(target?.role==="responsavel_sistema"&&!isOwner)throw new Error("Somente o Responsável pelo Sistema pode alterar a conta de Responsável.");
   if(target?.role==="administrador"&&target.active){const {count}=await admin.from("profiles").select("id",{count:"exact",head:true}).in("role",["administrador","responsavel_sistema"]).eq("active",true);if((count||0)<=1)throw new Error("Não é permitido remover ou desativar o último usuário com acesso administrativo total.");}
   if(target?.role==="responsavel_sistema"&&target.active){const {count}=await admin.from("profiles").select("id",{count:"exact",head:true}).eq("role","responsavel_sistema").eq("active",true);if((count||0)<=1)throw new Error("Não é permitido remover ou desativar o último Responsável pelo Sistema.");}
   return target;
  };
  if(action==="list"){
   const {data:authUsers,error:listError}=await admin.auth.admin.listUsers({page:1,perPage:500});if(listError)return json({error:listError.message},400);
   const {data:profiles,error:profilesError}=await admin.from("profiles").select("id,full_name,role,active,created_at,updated_at");if(profilesError)return json({error:profilesError.message},400);
   const profileMap=new Map((profiles||[]).map((p:any)=>[p.id,p]));
   return json({users:(authUsers.users||[]).map((u:any)=>{const p:any=profileMap.get(u.id);return{id:u.id,email:u.email||"",full_name:p?.full_name||u.user_metadata?.full_name||"",role:p?.role||"professor",active:p?.active===true,created_at:u.created_at,last_sign_in_at:u.last_sign_in_at||null};})});
  }
  if(action==="invite"){
   const full_name=String(body.full_name||"").trim(),email=String(body.email||"").trim().toLowerCase(),role=String(body.role||"") as AppRole;
   if(full_name.length<3||full_name.length>120)return json({error:"Informe o nome completo (3 a 120 caracteres)."},400);
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>180)return json({error:"E-mail inválido."},400);
   if(!allowedRoles.includes(role))return json({error:"Perfil inválido."},400);
   if(role==="responsavel_sistema"&&!isOwner)return json({error:"Somente o Responsável pelo Sistema pode criar outro perfil de Responsável."},403);
   const {data:inviteData,error:inviteError}=await admin.auth.admin.inviteUserByEmail(email,{data:{full_name},redirectTo:"https://moyses21marks-bit.github.io/OASIS-CURSOS-THE/"});
   if(inviteError||!inviteData.user)return json({error:inviteError?.message||"Não foi possível enviar o convite. Verifique o SMTP do Supabase."},400);
   const active=true;
   const {error:insertError}=await admin.from("profiles").upsert({id:inviteData.user.id,full_name,role,active},{onConflict:"id"});
   if(insertError){await admin.auth.admin.deleteUser(inviteData.user.id);return json({error:"Convite criado, mas o perfil não pôde ser gravado: "+insertError.message},400);}
   
   await admin.from("audit_logs").insert({actor_id:actorId,action:"invite_user",table_name:"profiles",record_id:inviteData.user.id,details:{email,role,active}});
   return json({success:true,user_id:inviteData.user.id,message:active?"Convite enviado. O funcionário deverá definir a própria senha pelo e-mail.":"Convite enviado. A conta de Professor permanecerá bloqueada até a liberação do módulo docente."});
  }
  const targetId=String(body.user_id||"");
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetId))return json({error:"Identificador de usuário inválido."},400);
  if(action==="set_active"){
   const active=body.active===true;if(targetId===actorId&&!active)return json({error:"Você não pode desativar a própria conta."},400);
   const target=await protectLastAdmin(targetId);
   
   const {error:banError}=await admin.auth.admin.updateUserById(targetId,{ban_duration:active?"none":"876000h"});if(banError)return json({error:banError.message},400);
   const {error:updateError}=await admin.from("profiles").update({active}).eq("id",targetId);
   if(updateError){await admin.auth.admin.updateUserById(targetId,{ban_duration:active?"876000h":"none"});return json({error:updateError.message},400);}
   await admin.from("audit_logs").insert({actor_id:actorId,action:active?"activate_user":"deactivate_user",table_name:"profiles",record_id:targetId,details:{}});
   return json({success:true});
  }
  if(action==="set_role"){
   const role=String(body.role||"") as AppRole;if(!allowedRoles.includes(role))return json({error:"Perfil inválido."},400);
   const {data:target}=await admin.from("profiles").select("role,active").eq("id",targetId).maybeSingle();
   if(target?.role!==role)await protectLastAdmin(targetId);
   if(role==="responsavel_sistema"&&!isOwner)return json({error:"Somente o Responsável pelo Sistema pode atribuir esse perfil."},403);
   if(target?.role==="responsavel_sistema"&&!isOwner)return json({error:"Somente o Responsável pelo Sistema pode alterar essa conta."},403);
   if(targetId===actorId&&role!=="responsavel_sistema")return json({error:"Você não pode remover seu próprio perfil de Responsável pelo Sistema."},400);
   const {error}=await admin.from("profiles").update({role,}).eq("id",targetId);if(error)return json({error:error.message},400);
   
   await admin.from("audit_logs").insert({actor_id:actorId,action:"change_user_role",table_name:"profiles",record_id:targetId,details:{role}});
   return json({success:true});
  }
  if(action==="delete"){
   if(targetId===actorId)return json({error:"Você não pode excluir a própria conta."},400);
   await protectLastAdmin(targetId);
   const {error}=await admin.auth.admin.deleteUser(targetId);if(error)return json({error:error.message},400);
   await admin.from("audit_logs").insert({actor_id:actorId,action:"delete_user",table_name:"profiles",record_id:targetId,details:{}});
   return json({success:true});
  }
  return json({error:"Ação desconhecida."},400);
 }catch(error){return json({error:error instanceof Error?error.message:"Unexpected server error"},500);}
});
Deno.serve((req:Request)=>req.method==="OPTIONS"?new Response("ok",{headers:corsHeaders}):handler(req));