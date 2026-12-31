/**
 * Animated saffron & green floating circles.
 * Position: absolute, z-0. Wrap the sibling content in relative z-10.
 */
export default function FloatingBackground() {
  return (
    <div className="floating-bg" aria-hidden>
      {/* ── Saffron circles ── */}
      <div className="orb orb-saffron-xl" style={{ width:520, height:520, top:"-140px", right:"-140px" }} />
      <div className="orb orb-saffron-lg" style={{ width:260, height:260, top:"38%", left:"-80px" }} />
      <div className="orb orb-saffron-sm" style={{ width:110, height:110, top:"18%", right:"22%" }} />
      <div className="orb orb-saffron-sm" style={{ width:70,  height:70,  bottom:"28%", left:"42%", animationDelay:"2s" }} />

      {/* ── Green circles ── */}
      <div className="orb orb-green-xl"  style={{ width:580, height:580, bottom:"-180px", left:"-160px" }} />
      <div className="orb orb-green-lg"  style={{ width:300, height:300, top:"10%", left:"18%" }} />
      <div className="orb orb-green-sm"  style={{ width:130, height:130, bottom:"20%", right:"12%", animationDelay:"1.5s" }} />
      <div className="orb orb-green-sm"  style={{ width:80,  height:80,  top:"55%", right:"38%", animationDelay:"3s" }} />

      {/* ── Thin ring outlines ── */}
      <div style={{
        position:"absolute", width:360, height:360, top:"12%", right:"8%",
        borderRadius:"50%", border:"1px solid rgba(255,107,0,0.09)",
        animation:"float-a 18s ease-in-out infinite",
      }}/>
      <div style={{
        position:"absolute", width:260, height:260, bottom:"15%", left:"30%",
        borderRadius:"50%", border:"1px solid rgba(19,136,8,0.09)",
        animation:"float-b 14s ease-in-out infinite reverse",
      }}/>
      <div style={{
        position:"absolute", width:520, height:520, bottom:"-80px", right:"-60px",
        borderRadius:"50%", border:"1px solid rgba(255,107,0,0.05)",
        animation:"float-c 22s ease-in-out infinite",
      }}/>
    </div>
  );
}
