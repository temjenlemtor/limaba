// ---------- Neon Background ----------
const canvas=document.getElementById('backgroundCanvas');
const ctx=canvas.getContext('2d');
canvas.width=window.innerWidth;
canvas.height=window.innerHeight;
let particles=[];
for(let i=0;i<150;i++){particles.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height,r:Math.random()*2+1,dx:(Math.random()-0.5),dy:(Math.random()-0.5)});}
function animateBackground(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p=>{
    ctx.beginPath();
    ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle='#00f0ff';
    ctx.shadowBlur=10;
    ctx.shadowColor='#ff00ff';
    ctx.fill();
    p.x+=p.dx; p.y+=p.dy;
    if(p.x>canvas.width)p.x=0;if(p.x<0)p.x=canvas.width;
    if(p.y>canvas.height)p.y=0;if(p.y<0)p.y=canvas.height;
  });
  requestAnimationFrame(animateBackground);
}
animateBackground();
window.addEventListener('resize',()=>{canvas.width=window.innerWidth; canvas.height=window.innerHeight;});

// ---------- Panels ----------
function showPanel(panelId){
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.getElementById(panelId).classList.add('active');
}
showPanel('signupPanel');

// ---------- Signup ----------
document.getElementById('signupForm').addEventListener('submit',e=>{
  e.preventDefault();
  const fullName=document.getElementById('fullName').value.trim();
  const email=document.getElementById('email').value.trim();
  const password=document.getElementById('password').value;
  const confirmPassword=document.getElementById('confirmPassword').value;
  const phone=document.getElementById('phone').value.trim();
  if(!fullName||!email||!password||!confirmPassword||!phone){showMessage('signupMessage','⚠ Fill all fields!','red');return;}
  if(password!==confirmPassword){showMessage('signupMessage','⚠ Passwords do not match!','red');return;}
  showMessage('signupMessage',`✅ Welcome ${fullName}! Loading booking...`,'lime');
  setTimeout(()=>{showPanel('bookingPanel');initSeats();populateDays();},1000);
});
function showMessage(id,msg,color){const el=document.getElementById(id);el.textContent=msg;el.style.color=color;}

// ---------- Booking ----------
let selectedSeatType=null, selectedSeats=[];
const eventDays={'Concert':['Mon 7PM','Wed 8PM','Fri 9PM'],'Theater Play':['Tue 6PM','Thu 7PM','Sat 8PM'],'Movie Premiere':['Fri 5PM','Sat 6PM','Sun 7PM']};

// Seat Type Selection
document.querySelectorAll('.seatType').forEach(btn=>{
  btn.addEventListener('click',()=>{
    selectedSeatType={name:btn.textContent.split(' ')[0],price:parseInt(btn.dataset.price)};
    document.querySelectorAll('.seatType').forEach(b=>b.style.boxShadow='none');
    btn.style.boxShadow='0 0 25px #ff00ff';
    updateSummary();
  });
});

// Populate Days
document.getElementById('eventSelect').addEventListener('change',populateDays);
function populateDays(){
  const select=document.getElementById('eventDay');
  select.innerHTML='<option value="" disabled selected>Select Day/Time</option>';
  const event=document.getElementById('eventSelect').value;
  if(event && eventDays[event]){
    eventDays[event].forEach(d=>{
      const opt=document.createElement('option'); opt.value=d; opt.textContent=d; select.appendChild(opt);
    });
  }
}

// Initialize Seats
function initSeats(){
  const seatGrid=document.getElementById('seatGrid'); seatGrid.innerHTML=''; selectedSeats=[];
  const rows=['A','B','C','D'], cols=5, taken=[];
  while(taken.length<6){let s=Math.floor(Math.random()*20); if(!taken.includes(s))taken.push(s);}
  let count=0;
  for(let r=0;r<rows.length;r++){
    for(let c=1;c<=cols;c++){
      const seat=document.createElement('div'); seat.classList.add('seat'); seat.dataset.id=rows[r]+c; seat.textContent=rows[r]+c;
      if(taken.includes(count)) seat.classList.add('taken');
      seat.addEventListener('click',()=>{
        if(seat.classList.contains('taken')) return;
        if(selectedSeats.includes(seat.dataset.id)){selectedSeats=selectedSeats.filter(s=>s!==seat.dataset.id); seat.classList.remove('selected');}
        else{selectedSeats.push(seat.dataset.id); seat.classList.add('selected');}
        updateSummary();
      });
      seatGrid.appendChild(seat); count++;
    }
  }
}

// Update Summary
function updateSummary(final=false){
  const summary=document.getElementById('summary');
  const event=document.getElementById('eventSelect').value||'Not selected';
  const day=document.getElementById('eventDay').value||'Not selected';
  const ticketCount=parseInt(document.getElementById('ticketCount').value)||0;
  const seats=selectedSeats.join(', ')||'None';
  const seatTypeName=selectedSeatType?selectedSeatType.name:'None';
  const price=selectedSeatType?selectedSeatType.price*ticketCount:0;
  summary.innerHTML=`<strong>Event:</strong> ${event}<br><strong>Day/Time:</strong> ${day}<br><strong>Seat Type:</strong> ${seatTypeName}<br><strong>Seats:</strong> ${seats}<br><strong>Tickets:</strong> ${ticketCount}<br><strong>Total Price:</strong> $${price}${final?' ✅':''}`;
}

// Booking Submit + Flying Tickets
document.getElementById('bookingForm').addEventListener('submit',function(e){
  e.preventDefault();
  const event=document.getElementById('eventSelect').value;
  const day=document.getElementById('eventDay').value;
  const ticketCount=parseInt(document.getElementById('ticketCount').value);
  if(!event||!day||!selectedSeatType||selectedSeats.length===0||ticketCount<1){showMessage('bookingMessage','⚠ Complete all booking options!','red');return;}
  showMessage('bookingMessage','🎉 Booking in progress...','lime');
  animateTickets();
});

// Animate flying tickets + particle explosion
function animateTickets(){
  const summary=document.getElementById('summary');
  selectedSeats.forEach(seatId=>{
    const seat=[...document.querySelectorAll('.seat')].find(s=>s.dataset.id===seatId);
    if(!seat) return;
    const flyer=document.createElement('div'); flyer.classList.add('ticket-fly'); flyer.textContent=seatId;
    const rect=seat.getBoundingClientRect();
    flyer.style.top=rect.top+'px'; flyer.style.left=rect.left+'px'; document.body.appendChild(flyer);
    const target=document.getElementById('summary').getBoundingClientRect();
    const dx=target.left+target.width/2-rect.left-15;
    const dy=target.top+target.height/2-rect.top-15;
    flyer.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(0.5)`,opacity:0}],{duration:1200,easing:'ease-in-out'}).onfinish=()=>{
      flyer.remove();createParticles(target.left+target.width/2,target.top+target.height/2);
    };
  });
  setTimeout(()=>{showTicketPopup(document.getElementById('eventSelect').value,document.getElementById('eventDay').value,parseInt(document.getElementById('ticketCount').value)); updateSummary(true);},1300);
}

// Neon particle explosion
function createParticles(x,y){
  for(let i=0;i<30;i++){
    const p=document.createElement('div'); p.classList.add('particle'); p.style.left=x+'px'; p.style.top=y+'px';
    document.body.appendChild(p);
    const dx=(Math.random()-0.5)*200; const dy=(Math.random()-0.5)*200; const duration=1000+Math.random()*500;
    p.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:0}],{duration:duration,easing:'ease-out'}).onfinish=()=>{p.remove();}
  }
}

// Ticket Popup
function showTicketPopup(event,day,count){
  const popup=document.getElementById('ticketPopup'); popup.style.display='flex';
  document.getElementById('ticketDetails').innerHTML=`Event: ${event}<br>Day/Time: ${day}<br>Seats: ${selectedSeats.join(', ')}<br>Tickets: ${count}<br>Total: $${selectedSeatType.price*count}`;
}
function closeTicketPopup(){document.getElementById('ticketPopup').style.display='none';}
