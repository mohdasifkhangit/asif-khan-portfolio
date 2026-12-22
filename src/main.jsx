import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { portfolio } from './portfolio.js';
import { youtubeId, localAsset } from './media.js';
import './style.css';

const asset = path => localAsset(path, import.meta.env.BASE_URL);
const sprite = 'assets/images/neo-artwork.png';
const crops = {
  portrait: [104,1,481,481],
  shorts: [[793,35,284,505],[1080,105,307,546],[1391,152,280,498]],
  long: [0,484,791,445],
};

function Icon({ name, size=26, ...props }) {
  const paths = {
    film: <><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/></>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" fill="currentColor" stroke="none"/><path d="m10 9 5 3-5 3Z" fill="var(--tile)" stroke="none"/></>,
    music: <><path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="5.5" cy="18" rx="3.5" ry="2.5" fill="currentColor"/><ellipse cx="17.5" cy="16" rx="3.5" ry="2.5" fill="currentColor"/><path d="M3 3 21 21" stroke="var(--tile)" strokeWidth="5"/><path d="M3 3 21 21" strokeWidth="2"/></>,
    play: <path d="m9 5 12 7-12 7Z" fill="currentColor" stroke="none"/>,
    pause: <><path d="M8 5v14M16 5v14" strokeWidth="3"/></>,
    mute: <><path d="M11 5 6 9H2v6h4l5 4V5ZM16 9l5 6m0-6-5 6"/></>,
    sound: <><path d="M11 5 6 9H2v6h4l5 4V5ZM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
  };
  if(name==='resolve') return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" {...props}><path d="M24 4a11 11 0 1 1 0 22A11 11 0 0 1 24 4Z" fill="#149fdd" stroke="#171918" strokeWidth="2.5"/><path d="M11 23a11 11 0 1 1 0 22 11 11 0 0 1 0-22Z" fill="#fa5145" stroke="#171918" strokeWidth="2.5"/><path d="M37 23a11 11 0 1 1 0 22 11 11 0 0 1 0-22Z" fill="#a1c935" stroke="#171918" strokeWidth="2.5"/></svg>;
  return <svg width={size} height={size} viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}

function Artwork({ path, crop, className='' }) {
  if(path) return <img className={'artwork '+className} src={asset(path)} alt="" />;
  const [x,y,w,h] = crop;
  const style = {backgroundImage: 'url("'+asset(sprite)+'")', backgroundSize: (1672/w*100)+'% '+(941/h*100)+'%', backgroundPosition: (x/(1672-w)*100)+'% '+(y/(941-h)*100)+'%'};
  return <div className={'artwork placeholder '+className} aria-hidden="true"><div className="sprite-crop" style={{...style,'--crop-aspect':w/h}}/></div>;
}

function ShortVideo({ item, index, active, setActive, muted, setMuted, reducedMotion }) {
  const ref = useRef(null);
  const serial = useRef(0);
  const [started,setStarted] = useState(false);
  const [error,setError] = useState(false);
  const [blocked,setBlocked] = useState(false);
  const [loaded,setLoaded] = useState(false);
  const [duration,setDuration] = useState(0);
  const [time,setTime] = useState(0);
  const isActive = active===index;

  function stopMedia() {
    serial.current++;
    if(ref.current) { ref.current.pause(); try { ref.current.currentTime=0; } catch {} }
    setStarted(false);
    setTime(0);
    setBlocked(false);
  }
  function play(userGesture=false, forceSound=false) {
    const video=ref.current;
    if(!video) return;
    setActive(index);
    const request=++serial.current;
    setLoaded(true); setError(false); setBlocked(false);
    if(!video.getAttribute('src')) video.src=asset(item.src);
    video.muted=forceSound ? false : muted;
    video.play().then(()=>{
      if(request===serial.current) setStarted(true);
      
    }).catch(e=>{
      if(request!==serial.current) return;
      if(e.name==='NotAllowedError' && !video.muted) {
        video.muted=true;
        setBlocked(true);
        video.play().then(()=>{if(request===serial.current) setStarted(true); }).catch(()=>{});
      } else if(e.name!=='AbortError') setError(true);
    });
  }
  useEffect(()=>{if(!isActive) stopMedia();},[isActive]);
  useEffect(()=>{if(ref.current && !blocked) ref.current.muted=muted;},[muted,blocked]);
  function deactivate() {stopMedia(); setActive(current=>current===index ? null : current);}
  function toggleSound(e) {
    e.stopPropagation();
    if(muted || blocked) {setMuted(false); play(true,true);}
    else {setMuted(true); if(ref.current) ref.current.muted=true;}
  }
  const timestamp = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
  return <article className="short-video video-tile" onPointerEnter={e=>{if(e.pointerType==='mouse' && !reducedMotion) play();}} onPointerLeave={e=>{if(e.pointerType==='mouse') deactivate();}}>
    <Artwork path={item.poster} crop={crops.shorts[index]}/>
    <video ref={ref} className={started?'playing':''} playsInline loop preload="none" onLoadedMetadata={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)} onTimeUpdate={e=>setTime(e.currentTarget.currentTime)} onPlaying={()=>setStarted(true)} onError={()=>{if(loaded) {setError(true);setStarted(false);}}} />
    <button className="video-hit" aria-label={(started?'Pause ':'Play ')+item.title} onClick={()=>started?deactivate():play(true)}>
      {!started && <span className="play-circle"><Icon name="play" size={26}/></span>}
    </button>
    <div className="video-controls">
      <button className="control-play" aria-label={started?'Pause video':'Play video'} onClick={()=>started?deactivate():play(true)}><Icon name={started?'pause':'play'} size={18}/></button>
      <input className="seek" aria-label="Seek video" type="range" min="0" max={duration||1} step="0.1" value={Math.min(time,duration||1)} disabled={!duration} onChange={e=>{const t=Number(e.target.value);if(ref.current){ref.current.currentTime=t;setTime(t);}}}/>
      <span className="video-time">{timestamp(time)}</span>
    </div>
    <button className="mute-btn" type="button" aria-label={muted||blocked?'Unmute preview':'Mute preview'} title={muted||blocked?'Unmute':'Mute'} onClick={toggleSound}><Icon name={muted||blocked?'mute':'sound'} size={19}/></button>
    {isActive && blocked && <button className="sound-prompt" onClick={e=>{e.stopPropagation();setMuted(false);play(true,true);}}>Tap for sound</button>}
    {isActive && error && <div className="video-message" role="status">Preview unavailable<br/><small>Add your MP4 file</small></div>}
  </article>;
}

function Social({label,icon,href,onMissing,color}) {
  const child=<><Icon name={icon} size={21}/><span>{label}</span><span className="out-arrow" aria-hidden="true">↗</span></>;
  return href ? <a className={'tile social '+color} href={href} target={icon==='email'?undefined:'_blank'} rel="noopener noreferrer">{child}</a> :
    <button className={'tile social '+color} onClick={()=>onMissing(label)}>{child}</button>;
}

function Modal({ children, title, onClose }) {
  const ref=useRef(null);
  useEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    return ()=>{if(dialog.open) dialog.close();};
  },[]);
  return <dialog ref={ref} className="modal" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===ref.current) onClose();}}>
    <div className="modal-body"><div className="modal-heading"><h2>{title}</h2><button autoFocus className="close-btn" aria-label="Close" onClick={onClose}><Icon name="close"/></button></div>{children}</div>
  </dialog>;
}

function App() {
  const [active,setActive]=useState(null);
  const [muted,setMuted]=useState(false);
  const [modal,setModal]=useState(null);
  const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const id=youtubeId(portfolio.longVideo.youtubeUrl);
  useEffect(()=>{
    const q=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>setReducedMotion(q.matches);
    q.addEventListener('change',change);
    const hide=()=>{if(document.hidden)setActive(null);};
    document.addEventListener('visibilitychange',hide);
    return()=>{q.removeEventListener('change',change);document.removeEventListener('visibilitychange',hide);};
  },[]);
  function openModal(value){setActive(null);setModal(value);}
  return <div className="site-frame" id="top">
    <header className="site-header">
      <a className="wordmark" href="#top" aria-label="Asif Khan home"><span className="brand-icon"><Icon name="film" size={24}/></span><span>{portfolio.name}</span></a>
      <nav className="main-nav" aria-label="Main navigation">
        <a className="nav-btn nav-accent" href="#work">Work</a>
        <a className="nav-btn" href="#about">About</a>
        {portfolio.email?<a className="nav-btn" href={'mailto:'+portfolio.email}>Contact</a>:<button className="nav-btn" onClick={()=>openModal('Email')}>Contact</button>}
      </nav>
    </header>
    <main className="portfolio" aria-label="Asif Khan portfolio">
    <section id="about" className="intro" aria-label="About Asif Khan">
      <div className="tile portrait"><Artwork path={portfolio.portrait} crop={crops.portrait}/></div>
      <div className="tile bio">
        <h1>{portfolio.name}</h1>
        <p>{portfolio.role}</p>
      </div>
    </section>
    <section className="connect" aria-label="Skills and contact">
      <div className="skills">
        <div className="tile skill sage"><Icon name="music" size={34}/><span>Music-Free<br/>Editing</span></div>
        <div className="tile skill sand"><Icon name="resolve" size={34}/><span>DaVinci<br/>Resolve</span></div>
      </div>
      <nav className="socials" aria-label="Contact and social links">
        <Social label="Instagram" icon="instagram" color="graphite" href={portfolio.instagram} onMissing={openModal}/>
        <Social label="Email" icon="email" color="graphite" href={portfolio.email?'mailto:'+portfolio.email:''} onMissing={openModal}/>
        <Social label="YouTube" icon="youtube" color="graphite" href={portfolio.youtubeChannel} onMissing={openModal}/>
      </nav>
    </section>
    <section id="work" className="short-work" aria-labelledby="short-heading">
      <h2 id="short-heading" className="tile section-heading">Short-form edits</h2>
      <div className="shorts">{portfolio.shortVideos.map((item,i)=><ShortVideo key={i} item={item} index={i} active={active} setActive={setActive} muted={muted} setMuted={setMuted} reducedMotion={reducedMotion}/>)}</div>
    </section>
    <section className="long-work" aria-labelledby="long-heading">
      <h2 id="long-heading" className="tile section-heading">Long-form edit</h2>
      <button className="long-video video-tile" aria-label={'Watch '+portfolio.longVideo.title} onClick={()=>openModal('long')}>
        <Artwork path={portfolio.longVideo.poster || (id?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'')} crop={crops.long}/>
        <span className="play-circle"><Icon name="play" size={30}/></span>
        <span className="long-controls"><Icon name="play" size={18}/><span>Watch long-form edit</span><span className="long-platform">YouTube ↗</span></span>
      </button>
    </section>
    </main>
    <footer className="site-footer"><span>© {new Date().getFullYear()} {portfolio.name}</span><a href="#top">Back to top ↑</a></footer>
    {modal && <Modal title={modal==='long'?portfolio.longVideo.title:modal} onClose={()=>setModal(null)}>
      {modal==='long' && id ? <><iframe title={portfolio.longVideo.title} className="youtube-player" src={'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><a className="watch-link" href={'https://www.youtube.com/watch?v='+id} target="_blank" rel="noreferrer">Watch on YouTube ↗</a></> : <p className="missing">{modal==='long'?'Add your YouTube video link in src/portfolio.js.':'This link is not configured yet. Add it in src/portfolio.js.'}</p>}
    </Modal>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
