const $=id=>document.getElementById(id), modes=['Купить','Снять','Новостройки'],data=JSON.parse(localStorage.krPosts||'[]'),likes=new Set(JSON.parse(localStorage.krLikes||'[]'))
let mode=0,saved=false,query={}
const cities=['Алматы','Астана','Шымкент'],addresses=['Бостандыкский р-н','Есильский р-н','Каратауский р-н','Медеуский р-н','Алмалинский р-н','Нуринский р-н','Абайский р-н','Наурызбайский р-н','Ауэзовский р-н','Алматинский р-н','Енбекшинский р-н','Турксибский р-н']
const listings=[...data]
for(let m=0;m<3;m++)addresses.forEach((address,i)=>{
let house=i%4===2||i===11
if(m===2&&house)return
listings.push({id:m*12+i,m,address,city:cities[i%4%3],kind:house?'дом':'квартира',rooms:[2,3,5,2,1,3,4,2,3,1,5,4][i],area:[65,92,210,74,42,86,165,58,95,39,240,190][i]+m,price:m===1?(180+i*25)*1000:([42.5,58,85,49.9,29,55,72,38,67,26,96,78][i]+m)*1e6,img:i,phone:'Демо-объявление · контакт недоступен'})
})
const heart=on=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="${on?'#ef4056':'none'}" stroke="${on?'#ef4056':'currentColor'}" stroke-width="1.8"><path d="M12 21C9 18 2 14 2 8a5.4 5.4 0 0 1 10-3 5.4 5.4 0 0 1 10 3c0 6-7 10-10 13Z"/></svg>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;')
function info(a){return `<img src="${a.img}.jpg" alt="${a.kind}"><b>${a.price.toLocaleString('ru-RU')} ₸${a.m===1?' / мес':''}</b><p>${a.rooms}-комн. ${a.kind} · ${a.area} м²</p><small>${a.city}, ${esc(a.address)}</small>`}
function render(){
$('tabs').innerHTML=modes.map((v,i)=>`<button class="${!saved&&mode===i?'on':''}" onclick="reset(${i})">${v}</button>`).join('')
$('fav').innerHTML=heart(saved)+' <span>Избранное</span> '+(likes.size||'')
let q=query,items=listings.filter(a=>saved?likes.has(a.id):a.m===mode&&(!q.city||q.city===a.city)&&(!q.kind||q.kind===a.kind)&&(!q.rooms||+q.rooms===Math.min(4,a.rooms))&&a.price>=(+q.low||0)&&(!q.high||a.price<=+q.high))
let order=$('sort').selectedIndex
if(order)items.sort((a,b)=>(order===1?1:-1)*(a.price-b.price))
$('heading').textContent=saved?'Избранное':Object.values(q).some(Boolean)?'Результаты поиска':['Свежие объявления','Аренда жилья','Новостройки'][mode]
$('count').textContent=items.length
$('grid').innerHTML=items.map(a=>`<article tabindex="0">${info(a)}<button aria-label="В избранное" aria-pressed="${likes.has(a.id)}">${heart(likes.has(a.id))}</button></article>`).join('')||'<div>Здесь пока пусто <button onclick="reset(0)">Все объявления</button></div>'
document.querySelectorAll('article').forEach((el,i)=>{
let a=items[i]
el.onclick=()=>{$('content').innerHTML=info(a)+'<p>'+['Продажа','Аренда','Новостройка'][a.m]+'</p><button class=blue>Показать телефон</button>';$('content').lastChild.onclick=e=>e.target.textContent=a.phone;$('modal').showModal()}
el.onkeydown=e=>{if(e.target===el&&e.key==='Enter')el.click()}
el.lastChild.onclick=e=>{e.stopPropagation();likes.has(a.id)?likes.delete(a.id):likes.add(a.id);localStorage.krLikes=JSON.stringify([...likes]);render()}
})
}
function reset(i){mode=i;saved=false;query={};$('filters').reset();$('sort').selectedIndex=0;render()}
$('logo').onclick=()=>reset(0)
$('fav').onclick=()=>{saved=!saved;render()}
$('filters').onsubmit=e=>{e.preventDefault();saved=false;for(let id of ['city','kind','rooms','low','high'])query[id]=$(id).value;render()}
$('sort').onchange=render
$('close').onclick=()=>$('modal').close()
$('post').onclick=()=>{
$('content').innerHTML=`<h2>Подать объявление</h2><form><select name=m><option value=0>Продажа</option><option value=1>Аренда</option><option value=2>Новостройка</option></select><select name=city>${$('city').innerHTML}</select><select name=kind>${$('kind').innerHTML}</select><input required name=address placeholder="Район или адрес"><input required type=number min=1 name=rooms placeholder="Количество комнат"><input required type=number min=1 step=0.1 name=area placeholder="Площадь, м²"><input required type=number min=1 name=price placeholder="Цена, ₸"><input required name=phone placeholder="Телефон"><small>Сохранится в этом браузере. Фото подберём из примеров.</small><button class=blue>Добавить</button></form>`
let f=$('content').lastChild
for(let k of ['city','kind'])f.elements[k].options[0].remove()
f.elements.m.value=mode
f.onsubmit=e=>{e.preventDefault();let a=Object.fromEntries(new FormData(f));a.id=Date.now();a.price=+a.price;a.m=+a.m;a.img=a.kind==='дом'?2:4;data.unshift(a);localStorage.krPosts=JSON.stringify(data);listings.unshift(a);$('modal').close();reset(a.m)}
$('modal').showModal()
}
render()
