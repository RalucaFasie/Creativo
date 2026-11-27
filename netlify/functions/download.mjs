import Stripe from 'stripe';
export const handler=async(event)=>{
try{
const id=event.queryStringParameters?.session_id;
if(!id||!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id))return {statusCode:400,body:'Invalid session'};
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
const s=await stripe.checkout.sessions.retrieve(id);
if(s.payment_status!=='paid'||s.mode!=='payment'||!s.metadata?.kind)return {statusCode:403,body:'Payment required'};
const m=s.metadata;
const titles={ro:{letter:'Scrisoare de la Moș Crăciun',invitation:'Invitație',certificate:'Diplomă',cv:'CV'},es:{letter:'Carta de Papá Noel',invitation:'Invitación',certificate:'Diploma',cv:'CV'},en:{letter:'Santa letter',invitation:'Invitation',certificate:'Certificate',cv:'CV'}};
const title=titles[m.lang]?.[m.kind];if(!title)return {statusCode:400,body:'Invalid product'};
return {statusCode:200,headers:{'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="creativo.txt"','Cache-Control':'no-store'},body:title+'\n\n'+m.name+'\n\n'+m.details};
}catch(e){return {statusCode:503,body:'Download unavailable'};}
};