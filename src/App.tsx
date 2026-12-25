import { useEffect, useMemo, useState } from 'react';
import deckData from './cards.json';
import { ArrowLeft, ArrowRight, Check, Clock3, Crown, Flag, HelpCircle, Pause, Play, RotateCcw, Trophy, X } from 'lucide-react';

type Prompt = { id:number; question:string; answer:string; tag:string };
type Card = { id:number; items:Prompt[] };
type Team = { id:number; name:string; score:number };
type Mode = 'physical'|'digital';
const CARDS = deckData as Card[];
const shuffle = <T,>(a:T[]) => {const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};

export default function App(){
 const [screen,setScreen]=useState<'home'|'setup'|'game'|'winner'>('home');
 const [mode,setMode]=useState<Mode>('digital');
 const [teamNames,setTeamNames]=useState('Équipe 1, Équipe 2');
 const [duration,setDuration]=useState(30);
 const [target,setTarget]=useState(20);
 const [teams,setTeams]=useState<Team[]>([]);
 const [turn,setTurn]=useState(0);
 const [seconds,setSeconds]=useState(30);
 const [running,setRunning]=useState(false);
 const [cards,setCards]=useState<Card[]>([]);
 const [card,setCard]=useState<Card|null>(null);
 const [word,setWord]=useState(0);
 const [history,setHistory]=useState<string[]>([]);
 const [rules,setRules]=useState(false);
 const [showAnswer,setShowAnswer]=useState(false);
 const active=teams.length?teams[turn%teams.length]:null;
 const prompt=card?.items[word];
 const roundDone=word>=5;
 const canPlay=running&&seconds>0&&!roundDone;
 const winner=teams.find(t=>t.score>=target);
 const categories=useMemo(()=>new Set(CARDS.flatMap(c=>c.items.map(p=>p.tag))).size,[]);
 useEffect(()=>{if(!running)return;const timer=window.setInterval(()=>setSeconds(s=>{if(s<=1){window.clearInterval(timer);setRunning(false);return 0;}return s-1;}),1000);return()=>window.clearInterval(timer);},[running]);
 useEffect(()=>{if(winner){setRunning(false);setScreen('winner');}},[winner]);
 useEffect(()=>{try{localStorage.setItem('30s-rdc-last-game',JSON.stringify({teams,turn,mode,target,duration,cards,card,word,history}));}catch{}},[teams,turn,mode,target,duration,cards,card,word,history]);
 function start(){const names=teamNames.split(',').map(x=>x.trim()).filter(Boolean).slice(0,6);if(names.length<2){alert('Il faut au moins deux équipes.');return;}const shuffled=shuffle(CARDS);setTeams(names.map((name,i)=>({id:i+1,name,score:0})));setCards(shuffled.slice(1));setCard(shuffled[0]);setTurn(0);setWord(0);setSeconds(duration);setHistory([]);setShowAnswer(false);setRunning(false);setScreen('game');}
 function nextWord(){if(!canPlay)return;setShowAnswer(false);setWord(w=>w+1);if(word===4)setRunning(false);}
 function correct(){if(!active||!canPlay)return;setTeams(old=>old.map(t=>t.id===active.id?{...t,score:t.score+1}:t));const label=mode==='physical'?'Mot trouvé sur la carte physique':prompt?.question;if(label)setHistory(old=>[`${active.name} · ${label}`,...old].slice(0,8));nextWord();}
 function nextTurn(){setRunning(false);setSeconds(duration);setTurn(t=>t+1);setShowAnswer(false);setWord(0);if(mode==='digital'){const remaining=cards.length?cards:shuffle(CARDS);setCard(remaining[0]);setCards(remaining.slice(1));}}
 function quit(){setRunning(false);setScreen('home');}
 return <div className="app">
 <header><div className="brand" onClick={quit}><div className="logo">30</div><div><b>30 SECONDES</b><small>SPÉCIAL RDC</small></div></div><button className="help" onClick={()=>setRules(true)}><HelpCircle size={18}/> RÈGLES</button></header>
 {screen==='home'&&<main className="wrap">
  <section className="hero"><div className="flagline"><Flag size={15}/> LE JEU QUI RASSEMBLE · ÉDITION CONGOLAISE</div><h1>30 secondes.<br/><em>1000 éclats</em> de rire.</h1><p>Fais deviner le plus de mots possible avant la fin du chrono. En famille, entre amis ou entre équipes : que le meilleur gagne !</p><button className="yellow" onClick={()=>setScreen('setup')}>JOUER MAINTENANT <ArrowRight size={17}/></button><div className="hero-card"><span>30</span><b>SPÉCIAL<br/>RDC</b><small>150 CARTES · 750 MOTS</small></div></section>
  <div className="stats"><div><b>150</b><small>CARTES</small></div><div><b>750</b><small>MOTS À DEVINER</small></div><div><b>2–6</b><small>ÉQUIPES</small></div><div><b>{categories}</b><small>UNIVERS</small></div></div>
  <h2>Choisis ton mode de jeu</h2><div className="modes"><button className={mode==='physical'?'chosen':''} onClick={()=>setMode('physical')}><span>🎲</span><b>Compagnon physique</b><p>Utilise ton coffret. Le site gère le chronomètre, les équipes et les scores.</p></button><button className={mode==='digital'?'chosen':''} onClick={()=>setMode('digital')}><span>⚡</span><b>Jeu numérique</b><p>Joue directement sur le web, sans cartes ni plateau physique.</p></button></div><button className="primary full" onClick={()=>setScreen('setup')}>CONFIGURER UNE PARTIE <ArrowRight size={17}/></button>
 </main>}
 {screen==='setup'&&<main className="wrap setup"><button className="back" onClick={()=>setScreen('home')}><ArrowLeft size={16}/> RETOUR</button><h1>Prépare la partie.</h1><p>Entre les noms des équipes et choisis les règles.</p><section className="panel"><label>NOMS DES ÉQUIPES <small>2 À 6 · SÉPARÉS PAR DES VIRGULES</small></label><textarea rows={3} value={teamNames} onChange={e=>setTeamNames(e.target.value)}/><label>DURÉE DE CHAQUE TOUR</label><div className="choices">{[30,45,60].map(n=><button className={duration===n?'on':''} onClick={()=>setDuration(n)}>{n} SEC</button>)}</div><label>SCORE POUR GAGNER</label><div className="choices">{[10,15,20,25].map(n=><button className={target===n?'on':''} onClick={()=>setTarget(n)}>{n} PTS</button>)}</div><button className="primary full" onClick={start}>LANCER LA PARTIE <ArrowRight size={17}/></button></section></main>}
 {screen==='game'&&active&&<main className="wrap game"><div className="gamehead"><button className="back" onClick={()=>{if(confirm('Quitter cette partie ?'))quit();}}><X size={16}/> QUITTER</button><span>{mode==='physical'?'MODE COMPAGNON':'MODE NUMÉRIQUE'}</span></div><div className="scores">{teams.map(t=><div className={t.id===active.id?'active':''}><small>{t.name}</small><b>{t.score}</b></div>)}</div><div className="playgrid"><section><div className="turn"><small>AU TOUR DE</small><h1>{active.name}</h1></div><div className="timer"><small>TEMPS RESTANT</small><strong>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</strong><div className="bar"><i style={{width:`${seconds/duration*100}%`}}/></div><div className="timerbuttons"><button className="yellow" disabled={seconds===0||roundDone} onClick={()=>setRunning(v=>!v)}>{running?<Pause size={16}/>:<Play size={16}/>} {running?'PAUSE':'DÉMARRER'}</button><button className="light" disabled={word>0||seconds===0||roundDone} onClick={()=>{setRunning(false);setSeconds(duration);}}><RotateCcw size={15}/> RESET</button></div>{seconds===0&&<b className="expired">TEMPS ÉCOULÉ !</b>}</div>
 <div className="challenge"><div className="cardtop"><span>{mode==='physical'?'UTILISE TON COFFRET':`CARTE ${card?.id??'—'} / 150`}</span><span>{`MOT ${Math.min(word+1,5)} / 5`}</span></div>{roundDone?<><h2>Carte terminée !</h2><p>Passe à l’équipe suivante.</p></>:mode==='physical'?<><h2>Prêt ? Fais deviner les mots de ta carte.</h2><p>Utilise les cartes de ton coffret. Le chronomètre et les scores sont gérés ici.</p></>:<><small className="tag">{prompt?.tag}</small><h2>{prompt?.question}</h2><p>Fais deviner ce mot sans le prononcer ni l'épeler.</p>{showAnswer&&<p className="answer">Réponse : <b>{prompt?.answer}</b></p>}</>}<div className="actions">{mode==='digital'&&!roundDone&&<button className="light" disabled={!canPlay} onClick={()=>setShowAnswer(v=>!v)}>{showAnswer?'CACHER':'VOIR RÉPONSE'}</button>}<button className="light" disabled={!canPlay} onClick={nextWord}>PASSER <ArrowRight size={14}/></button><button className="correct" disabled={!canPlay} onClick={correct}><Check size={16}/> DEVINÉ +1</button></div></div><button className="endturn" onClick={nextTurn}>TERMINER LE TOUR ET PASSER À L'ÉQUIPE SUIVANTE <ArrowRight size={15}/></button></section>
 <aside><div className="sidepanel"><h3><Trophy size={15}/> CLASSEMENT</h3>{[...teams].sort((a,b)=>b.score-a.score).map((t,i)=><div className="rank"><span>{['🥇','🥈','🥉'][i]??i+1}</span>{t.name}<b>{t.score}</b></div>)}</div><div className="sidepanel"><h3>DERNIÈRES RÉPONSES</h3>{history.length?history.map(h=><p className="history">{h}</p>):<p className="muted">Les bonnes réponses apparaîtront ici.</p>}</div><p className="muted">Premier à {target} points remporte la partie.</p></aside></div></main>}
 {screen==='winner'&&<main className="wrap winner"><Crown size={48}/><small>PARTIE TERMINÉE</small><h1>On a un champion !</h1><h2>{winner?.name}</h2><strong>{winner?.score} POINTS</strong><button className="primary" onClick={()=>setScreen('setup')}>REJOUER</button><button className="light" onClick={quit}>ACCUEIL</button></main>}
 <footer>30 SECONDES · SPÉCIAL RDC <span>Fait avec fierté 🇨🇩</span> ÉDITION WEB</footer>
 {rules&&<div className="overlay" onClick={()=>setRules(false)}><section className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setRules(false)}><X/></button><h2>Comment jouer ?</h2><ol><li>Formez 2 à 6 équipes.</li><li>À chaque tour, un joueur fait deviner cinq mots.</li><li>Lancez le chrono : 30 secondes par défaut.</li><li>Une bonne réponse vaut 1 point. Passez les mots difficiles.</li><li>À la fin du temps ou après cinq mots, l'équipe suivante joue.</li><li>La première équipe à atteindre le score choisi gagne !</li></ol><button className="primary full" onClick={()=>setRules(false)}>J'AI COMPRIS</button></section></div>}
 </div>;
}