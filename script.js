/* ================================================
   GRADUATION INVITATION – script.js
   ================================================ */
(function () {
  "use strict";

  /* ══════════════════════════════════════════════
     NETWORK CANVAS
  ══════════════════════════════════════════════ */
  const canvas = document.getElementById("networkCanvas");
  const ctx    = canvas.getContext("2d");
  let W, H, nodes, packets;
  const NODE_COUNT   = 50;
  const PACKET_COUNT = 7;
  const CONNECT_DIST = 155;

  function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }

  function mkNode() {
    return { x: Math.random()*W, y: Math.random()*H,
             vx: (Math.random()-.5)*.4, vy: (Math.random()-.5)*.4,
             r: Math.random()*2.2+1.1, pulse: Math.random()*Math.PI*2, ps: .02+Math.random()*.02 };
  }
  function mkPacket(from, to) { return { from, to, t:0, speed: .004+Math.random()*.006 }; }

  function spawnPacket() {
    const from = Math.floor(Math.random()*NODE_COUNT);
    const candidates = [];
    for (let j=0; j<NODE_COUNT; j++) {
      if (j===from) continue;
      const dx=nodes[from].x-nodes[j].x, dy=nodes[from].y-nodes[j].y;
      if (Math.sqrt(dx*dx+dy*dy)<CONNECT_DIST) candidates.push(j);
    }
    if (!candidates.length) return;
    packets.push(mkPacket(from, candidates[Math.floor(Math.random()*candidates.length)]));
  }

  function initNodes() {
    nodes=[]; packets=[];
    for(let i=0;i<NODE_COUNT;i++) nodes.push(mkNode());
    for(let i=0;i<PACKET_COUNT;i++) spawnPacket();
  }

  function drawNetwork() {
    ctx.clearRect(0,0,W,H);
    // Edges
    for (let i=0;i<NODE_COUNT;i++) for (let j=i+1;j<NODE_COUNT;j++) {
      const dx=nodes[i].x-nodes[j].x, dy=nodes[i].y-nodes[j].y;
      const dist=Math.sqrt(dx*dx+dy*dy);
      if(dist>CONNECT_DIST) continue;
      const a=(1-dist/CONNECT_DIST)*.32;
      ctx.beginPath(); ctx.strokeStyle=`rgba(0,180,240,${a})`; ctx.lineWidth=.65;
      ctx.moveTo(nodes[i].x,nodes[i].y); ctx.lineTo(nodes[j].x,nodes[j].y); ctx.stroke();
    }
    // Packets
    packets = packets.filter(p => {
      p.t += p.speed;
      if (p.t>=1) { spawnPacket(); return false; }
      const nx=nodes[p.from].x+(nodes[p.to].x-nodes[p.from].x)*p.t;
      const ny=nodes[p.from].y+(nodes[p.to].y-nodes[p.from].y)*p.t;
      const g=ctx.createRadialGradient(nx,ny,0,nx,ny,8);
      g.addColorStop(0,"rgba(0,210,255,.8)"); g.addColorStop(1,"rgba(0,210,255,0)");
      ctx.beginPath(); ctx.fillStyle=g; ctx.arc(nx,ny,8,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.fillStyle="#00d2ff"; ctx.arc(nx,ny,2.5,0,Math.PI*2); ctx.fill();
      return true;
    });
    // Nodes
    nodes.forEach(n => {
      n.x+=n.vx; n.y+=n.vy;
      if(n.x<-10||n.x>W+10) n.vx*=-1;
      if(n.y<-10||n.y>H+10) n.vy*=-1;
      n.pulse+=n.ps;
      const scale=1+.18*Math.sin(n.pulse), r=n.r*scale;
      ctx.beginPath(); ctx.strokeStyle=`rgba(0,180,240,${.22+.18*Math.abs(Math.sin(n.pulse))})`; ctx.lineWidth=.8;
      ctx.arc(n.x,n.y,r+3,0,Math.PI*2); ctx.stroke();
      ctx.beginPath(); ctx.fillStyle=`rgba(0,210,255,${.55+.35*Math.abs(Math.sin(n.pulse))})`;
      ctx.arc(n.x,n.y,r,0,Math.PI*2); ctx.fill();
    });
    requestAnimationFrame(drawNetwork);
  }

  window.addEventListener("resize", () => { resize(); initNodes(); });
  resize(); initNodes(); drawNetwork();

  /* ══════════════════════════════════════════════
     LOADING SCREEN
  ══════════════════════════════════════════════ */
  const loadingScreen = document.getElementById("loadingScreen");
  const loadingBar    = document.getElementById("loadingBar");
  const loadingPct    = document.getElementById("loadingPercent");
  const mainContent   = document.getElementById("mainContent");
  let progress = 0;
  let isLoaded = document.readyState === 'complete';
  window.addEventListener('load', () => { isLoaded = true; });

  const loadTimer = setInterval(() => {
    if (!isLoaded && progress >= 90) {
      // Giữ ở 90-95% nếu ảnh chưa tải xong
      progress = 90 + Math.random() * 2;
    } else if (isLoaded) {
      // Nếu ảnh đã tải xong, phóng thẳng lên 100%
      progress += 5;
      if (progress > 100) progress = 100;
    } else {
      // Tăng từ từ khi mới vào
      progress += Math.random() * 3 + 0.8;
    }

    loadingBar.style.width = progress + "%";
    loadingPct.textContent = Math.floor(progress) + "%";
    
    if (progress >= 100 && isLoaded) {
      clearInterval(loadTimer);
      setTimeout(() => {
        loadingScreen.classList.add("fade-out");
        mainContent.classList.remove("hidden");
        observeAOS();
        setTimeout(() => loadingScreen.style.display="none", 700);
      }, 350);
    }
  }, 36);

  /* ══════════════════════════════════════════════
     COUNTDOWN TIMER
  ══════════════════════════════════════════════ */
  const eventDate = new Date("2026-06-10T16:00:00+07:00");

  function pad(n) { return String(n).padStart(2,"0"); }

  function flipNum(el, val) {
    if (el.textContent !== val) {
      el.style.transform = "scaleY(0)"; el.style.opacity="0";
      setTimeout(() => {
        el.textContent = val;
        el.style.transform="scaleY(1)"; el.style.opacity="1";
      }, 150);
    }
  }

  // Add transition to cd-num elements
  document.querySelectorAll(".cd-num").forEach(el => {
    el.style.transition = "transform .15s ease, opacity .15s ease";
    el.style.display = "inline-block";
  });

  function updateCountdown() {
    const diff = eventDate - new Date();
    if (diff <= 0) {
      ["cd-days","cd-hours","cd-mins","cd-secs"].forEach(id => {
        flipNum(document.getElementById(id), "00");
      });
      return;
    }
    flipNum(document.getElementById("cd-days"),  pad(Math.floor(diff/86400000)));
    flipNum(document.getElementById("cd-hours"), pad(Math.floor((diff%86400000)/3600000)));
    flipNum(document.getElementById("cd-mins"),  pad(Math.floor((diff%3600000)/60000)));
    flipNum(document.getElementById("cd-secs"),  pad(Math.floor((diff%60000)/1000)));
  }
  setInterval(updateCountdown, 1000);
  updateCountdown();

  /* ══════════════════════════════════════════════
     AOS – SCROLL ANIMATIONS
  ══════════════════════════════════════════════ */
  const aosObs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        e.target.style.transitionDelay = (i % 4) * .1 + "s";
        e.target.classList.add("aos-visible");
        aosObs.unobserve(e.target);
      }
    });
  }, { threshold: .12 });

  function observeAOS() {
    document.querySelectorAll("[data-aos]").forEach(el => aosObs.observe(el));
  }

  /* ══════════════════════════════════════════════
     EMAILJS CONFIGURATION (VITE ENV)
  ══════════════════════════════════════════════ */
  // Lấy các mã cấu hình từ file .env (thông qua Vite)
  const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "YOUR_PUBLIC_KEY";
  const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "YOUR_SERVICE_ID";
  const TEMPLATE_ID_OWNER  = import.meta.env.VITE_TEMPLATE_ID_OWNER || "YOUR_TEMPLATE_OWNER";
  const TEMPLATE_ID_GUEST  = import.meta.env.VITE_TEMPLATE_ID_GUEST || "YOUR_TEMPLATE_GUEST";

  if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY") {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }

  /* ══════════════════════════════════════════════
     RSVP FORM
  ══════════════════════════════════════════════ */
  const rsvpForm    = document.getElementById("rsvpForm");
  const rsvpSuccess = document.getElementById("rsvpSuccess");
  const submitBtn   = document.getElementById("submitBtn");

  // Add spinner style
  const sty = document.createElement("style");
  sty.textContent = `
    .spinner { width:16px;height:16px;border:2px solid rgba(255,255,255,.3);
      border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;display:inline-block; }
    @keyframes spin { to{transform:rotate(360deg)} }
    .shake { animation: shk .45s ease; }
    @keyframes shk { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 60%{transform:translateX(6px)} 80%{transform:translateX(-3px)} }
  `;
  document.head.appendChild(sty);

  function showErrorField(el) {
    el.style.borderColor = "rgba(255,80,80,.6)";
    el.style.boxShadow   = "0 0 0 3px rgba(255,80,80,.1)";
    el.addEventListener("input", () => { el.style.borderColor=""; el.style.boxShadow=""; }, { once:true });
  }

  rsvpForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const name = document.getElementById("f-name");
    const email = document.getElementById("f-email");
    const wish = document.getElementById("f-wish");
    const attend = document.querySelector('input[name="attend"]:checked');
    let ok = true;

    if (!name.value.trim()) { showErrorField(name); ok = false; }
    if (!email.value.trim() || !email.value.includes('@')) { showErrorField(email); ok = false; }
    
    if (!attend) {
      document.querySelectorAll(".radio-option").forEach(el => {
        el.style.borderColor = "rgba(255,80,80,.4)";
        setTimeout(()=>el.style.borderColor="", 1500);
      });
      ok = false;
    }

    if (!ok) {
      submitBtn.classList.add("shake");
      setTimeout(()=>submitBtn.classList.remove("shake"), 500);
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span> ĐANG GỬI...`;

    const isAttending = attend.value === 'yes';

    // Data gửi lên EmailJS
    const templateParams = {
      name: name.value.trim(),
      email: email.value.trim(),
      attend: isAttending ? 'Có tham dự' : 'Không tham dự',
      wish: wish.value.trim() || 'Không có lời nhắn',
      // Dữ liệu động cho nội dung thư
      guest_subject: isAttending 
        ? "Thư Cảm Ơn & Xác Nhận Tham Dự Lễ Tốt Nghiệp 🎓" 
        : "Cảm Ơn Lời Chúc Tốt Đẹp Của Bạn 💌",
      guest_message: isAttending 
        ? "Mình đã nhận được phản hồi của bạn. Cực kỳ trân trọng và cảm ơn bạn đã dành thời gian xác nhận đến chung vui cùng mình trong ngày lễ quan trọng này!" 
        : "Mình đã nhận được phản hồi của bạn. Rất tiếc vì bạn bận không thể đến được, nhưng mình cực kỳ trân trọng tình cảm và những lời chúc tốt đẹp của bạn!"
    };

    function showSuccess() {
      rsvpForm.style.cssText = "opacity:0;transform:translateY(-10px);transition:all .4s ease;";
      setTimeout(() => {
        rsvpForm.classList.add("hidden");
        rsvpSuccess.classList.remove("hidden");
        burst(rsvpSuccess.getBoundingClientRect().left + rsvpSuccess.offsetWidth/2,
              rsvpSuccess.getBoundingClientRect().top + 80);
      }, 420);
    }

    // Gửi email nếu đã cấu hình API Key
    if (typeof emailjs !== 'undefined' && EMAILJS_PUBLIC_KEY !== "YOUR_PUBLIC_KEY") {
      Promise.all([
        emailjs.send(EMAILJS_SERVICE_ID, TEMPLATE_ID_OWNER, templateParams),
        emailjs.send(EMAILJS_SERVICE_ID, TEMPLATE_ID_GUEST, templateParams)
      ]).then(() => {
        showSuccess();
      }).catch(err => {
        console.error("EmailJS Error:", err);
        alert("Có lỗi xảy ra khi gửi email. Vui lòng kiểm tra lại cấu hình EmailJS!");
        submitBtn.disabled = false;
        submitBtn.innerHTML = `GỬI XÁC NHẬN`;
      });
    } else {
      // Chế độ demo (khi chưa điền key)
      console.warn("EmailJS chưa được cấu hình. Đang chạy chế độ demo...");
      setTimeout(showSuccess, 1500);
    }
  });

  /* Particle burst */
  function burst(cx, cy) {
    const colors = ["#00d2ff","#0057ff","#7c3aed","#f5c518","#00ff88"];
    for (let i=0;i<30;i++) {
      const p = document.createElement("div");
      const angle = Math.PI*2/30*i;
      const dist  = 70+Math.random()*90;
      const color = colors[i%colors.length];
      const sz    = 4+Math.random()*5;
      p.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:${sz}px;height:${sz}px;
        border-radius:50%;background:${color};box-shadow:0 0 6px ${color};pointer-events:none;
        z-index:9998;transform:translate(-50%,-50%);transition:transform .9s cubic-bezier(.12,.9,.3,1),opacity .9s ease;opacity:1;`;
      document.body.appendChild(p);
      requestAnimationFrame(()=>{
        p.style.transform=`translate(${Math.cos(angle)*dist-sz/2}px,${Math.sin(angle)*dist-sz/2}px)`;
        p.style.opacity="0";
      });
      setTimeout(()=>p.remove(), 950);
    }
  }

  /* ══════════════════════════════════════════════
     SMOOTH SCROLL
  ══════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", function(e) {
      const t = document.querySelector(this.getAttribute("href"));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior:"smooth", block:"start" }); }
    });
  });

  /* ══════════════════════════════════════════════
     PARALLAX GLOW
  ══════════════════════════════════════════════ */
  document.addEventListener("mousemove", e => {
    const xp = (e.clientX/window.innerWidth-.5)*24;
    const yp = (e.clientY/window.innerHeight-.5)*24;
    const gl = document.querySelector(".glow-left");
    const gr = document.querySelector(".glow-right");
    if (gl) gl.style.transform = `translate(${xp}px,${yp}px)`;
    if (gr) gr.style.transform = `translate(${-xp}px,${-yp}px)`;
  });

})();
