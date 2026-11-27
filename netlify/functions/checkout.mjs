import Stripe from 'stripe';
const prices={letter:1500,invitation:1900,certificate:900,cv:1900};
export const handler=async(event)=>{
if(event.httpMethod!=='POST')return {statusCode:405,body:'Method not allowed'};
try{
const stripe=new Stripe(process.env.STRIPE_SECRET_KEY);
const {kind,name,details,lang}=JSON.parse(event.body||'{}');
if(!Object.hasOwn(prices,kind)||typeof name!=='string'||!name.trim()||name.length>100||typeof details!=='string'||details.length>400||!['ro','es','en'].includes(lang))return {statusCode:400,body:'Invalid input'};
const origin=process.env.URL;
if(!origin)throw Error('Missing site URL');
const session=await stripe.checkout.sessions.create({mode:'payment',line_items:[{quantity:1,price_data:{currency:'ron',unit_amount:prices[kind],product_data:{name:'Creativo '+kind}}}],metadata:{kind,name,details,lang},success_url:origin+'/?session_id={CHECKOUT_SESSION_ID}',cancel_url:origin+'/'});
return {statusCode:200,headers:{'Content-Type':'application/json'},body:JSON.stringify({url:session.url})};
}catch(e){return {statusCode:503,body:'Checkout unavailable'};}
};