function drawIng(x,id,s){
 x.save();x.scale(s/64,s/64);x.lineJoin='round';x.lineCap='round';x.lineWidth=2.5;x.strokeStyle='#4a3424';
 if(id==='flour'){x.fillStyle='#efe3c4';x.beginPath();x.moveTo(16,22);x.quadraticCurveTo(10,52,18,58);x.lineTo(46,58);x.quadraticCurveTo(54,52,48,22);x.closePath();x.fill();x.stroke();
  x.fillStyle='#e2d2a8';x.beginPath();x.moveTo(20,22);x.lineTo(24,10);x.lineTo(40,10);x.lineTo(44,22);x.closePath();x.fill();x.stroke();
  x.strokeStyle='#b8322a';x.beginPath();x.moveTo(18,24);x.lineTo(46,24);x.stroke();
  x.fillStyle='#8a6a3a';x.font='bold 11px Fredoka,sans-serif';x.textAlign='center';x.fillText('BARLEY',32,44);}
 else if(id==='bread'){x.fillStyle='#b98a52';x.beginPath();x.ellipse(32,38,26,15,-.15,0,7);x.fill();x.stroke();
  x.fillStyle='#d1a86c';x.beginPath();x.ellipse(30,33,22,10,-.15,0,7);x.fill();
  x.strokeStyle='#8a5e30';for(const k of[-10,0,10]){x.beginPath();x.moveTo(26+k,26);x.lineTo(34+k,38);x.stroke()}
  x.fillStyle='#8f9a6a';x.beginPath();x.arc(44,42,3,0,7);x.arc(20,44,2,0,7);x.fill();
  x.fillStyle='#c29a62';x.beginPath();x.arc(54,52,2.5,0,7);x.arc(10,54,2,0,7);x.fill();}
 else if(id==='broth'){x.fillStyle='#8a5a36';x.beginPath();x.moveTo(8,30);x.quadraticCurveTo(10,58,32,58);x.quadraticCurveTo(54,58,56,30);x.closePath();x.fill();x.stroke();
  x.fillStyle='#e0a43a';x.beginPath();x.ellipse(32,30,24,7,0,0,7);x.fill();x.stroke();
  x.fillStyle='#fbf3df';x.save();x.translate(32,24);x.rotate(-.5);x.fillRect(-14,-3,28,6);for(const k of[-14,14])for(const j of[-3,3]){x.beginPath();x.arc(k,j,4,0,7);x.fill()}x.restore();
  x.strokeStyle='rgba(255,255,255,.7)';x.beginPath();x.moveTo(20,14);x.quadraticCurveTo(16,8,22,4);x.moveTo(42,14);x.quadraticCurveTo(46,8,40,3);x.stroke();}
 else if(id==='egg'){x.fillStyle='#fffaf0';x.beginPath();x.ellipse(32,36,17,22,0,0,7);x.fill();x.stroke();
  x.fillStyle='rgba(180,150,110,.25)';x.beginPath();x.ellipse(38,42,9,13,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.ellipse(25,28,4,6,-.4,0,7);x.fill();}
 else if(id==='sucuk'){for(const[cx,cy,r]of[[22,40,14],[42,42,13],[32,24,13]]){x.fillStyle='#9b2a22';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.stroke();
   x.fillStyle='#c4463a';x.beginPath();x.arc(cx,cy,r-4,0,7);x.fill();x.fillStyle='#f3e2cf';for(let k=0;k<5;k++){x.beginPath();x.arc(cx+Math.cos(k*1.3)*(r-7)*.7,cy+Math.sin(k*1.7)*(r-7)*.7,1.6,0,7);x.fill()}}}
 else if(id==='rye'){x.strokeStyle='#7a5a2a';x.lineWidth=2.5;for(const a of[-.35,-.12,.12,.35]){x.save();x.translate(32,60);x.rotate(a);x.beginPath();x.moveTo(0,0);x.lineTo(0,-44);x.stroke();
   x.fillStyle='#a77a3a';for(let k=0;k<6;k++){x.beginPath();x.ellipse(-3,-30-k*4.2,2.6,4,-.5,0,7);x.fill();x.beginPath();x.ellipse(3,-30-k*4.2,2.6,4,.5,0,7);x.fill()}x.restore()}
  x.fillStyle='#b8322a';x.fillRect(22,44,20,5);}
 x.restore();
}
