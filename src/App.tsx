import { useEffect, useMemo, useRef, useState, type FormEvent, type ChangeEvent, type ReactNode, type CSSProperties } from "react";
import CalendarView from "./CalendarView";
import CloudSyncPanel, { type CloudWorkspace } from "./CloudSyncPanel";
import {
  Activity, Album, ArrowDownRight, ArrowUpRight, CalendarDays, Check,
  ChevronDown, Clock3, Command, Gamepad2, Headphones, LayoutDashboard,
  ListMusic, Menu, Moon, Music2, Plus, Search, Settings2, SlidersHorizontal,
  Sparkles, Sun, Tag, Trash2, X, BookOpen, Play, Pause, Upload, Pencil,
  MoreHorizontal, Star, PanelLeftClose, PanelLeftOpen, GraduationCap,
  GripVertical, Eye, EyeOff, ChevronUp
} from "lucide-react";

type Note = { id: number; title: string; body: string; tag: string; updated: string };
type Game = { id: number; title: string; platform: string; status: string; rating: number };
type EventItem = { id: number; title: string; date: string; time: string; category: string };
type Track = { id: number; title: string; artist: string; url: string; fileName: string };
type Grade = { id: number; subject: string; title: string; score: number; maxScore: number; coefficient: number; date: string };
type Page = "home" | "notes" | "games" | "music" | "grades" | "agenda" | "settings";
type DashboardWidget = "welcome" | "stats" | "notes" | "agenda" | "quick";
const dashboardLabels: Record<DashboardWidget, string> = { welcome: "Bienvenue", stats: "Statistiques", notes: "Notes récentes", agenda: "Agenda à venir", quick: "Raccourcis" };
const defaultDashboardOrder: DashboardWidget[] = ["welcome", "stats", "notes", "agenda", "quick"];
const today = new Date().toISOString().slice(0, 10);
const initialNotes: Note[] = [
  { id: 1, title: "Bienvenue sur ton Mini-Web", body: "Ton espace personnel commence ici.\\n\\nTu peux créer tes notes, organiser tes jeux, importer ta musique et planifier tes journées. Tout est pensé pour évoluer avec toi.", tag: "Personnel", updated: today },
  { id: 2, title: "Idées à développer", body: "- Personnaliser les widgets\\n- Synchroniser les données\\n- Ajouter des couvertures de jeux", tag: "Projet", updated: today }
];
const initialGames: Game[] = [
  { id: 1, title: "Minecraft", platform: "PC", status: "En cours", rating: 9 },
  { id: 2, title: "Terraria", platform: "PC", status: "À faire", rating: 10 },
  { id: 3, title: "Stardew Valley", platform: "PC", status: "Terminé", rating: 9 }
];
const initialEvents: EventItem[] = [
  { id: 1, title: "Organiser la semaine", date: today, time: "17:00", category: "Personnel" }
];
function readStore<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
function useStored<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => readStore(key, fallback));
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue] as const;
}
const nav = [
  { id: "home" as Page, label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "notes" as Page, label: "Bloc-notes", icon: BookOpen },
  { id: "games" as Page, label: "Mes jeux", icon: Gamepad2 },
  { id: "music" as Page, label: "Musique", icon: Headphones },
  { id: "grades" as Page, label: "Notes scolaires", icon: GraduationCap },
  { id: "agenda" as Page, label: "Agenda", icon: CalendarDays },
  { id: "settings" as Page, label: "Paramètres", icon: Settings2 }
];
const titles: Record<Page, string> = { home: "Ton espace, à ta façon.", notes: "Ton bloc-notes", games: "Ta collection", music: "Ton univers musical", grades: "Tes notes scolaires", agenda: "Ton agenda", settings: "Personnalise ton Mini-Web" };
const dateLabel = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [notes, setNotes] = useStored<Note[]>("mw-notes", initialNotes);
  const [games, setGames] = useStored<Game[]>("mw-games", initialGames);
  const [events, setEvents] = useStored<EventItem[]>("mw-events", initialEvents);
  const [grades, setGrades] = useStored<Grade[]>("mw-grades", []);
  const [dark, setDark] = useStored<boolean>("mw-dark", true);
  const [accent, setAccent] = useStored<string>("mw-accent", "#a58bfa");
  const [compact, setCompact] = useStored<boolean>("mw-compact", false);
  const [dashboardOrder, setDashboardOrder] = useStored<DashboardWidget[]>("mw-dashboard-order", defaultDashboardOrder);
  const [hiddenWidgets, setHiddenWidgets] = useStored<DashboardWidget[]>("mw-dashboard-hidden", []);
  const [draggingWidget, setDraggingWidget] = useState<DashboardWidget | null>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedNote, setSelectedNote] = useState<number | null>(1);
  const [noteDraft, setNoteDraft] = useState<Note | null>(null);
  const [showGameForm, setShowGameForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showGradeForm, setShowGradeForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playing, setPlaying] = useState<number | null>(null);
  const [audioName, setAudioName] = useState("Aucun titre sélectionné");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [gameDraft, setGameDraft] = useState({ title: "", platform: "PC", status: "À faire", rating: 0 });
  const [eventDraft, setEventDraft] = useState({ title: "", date: today, time: "18:00", category: "Personnel" });
  const [gradeDraft, setGradeDraft] = useState({ subject: "", title: "", score: "15", maxScore: "20", coefficient: "1", date: today });
  const [noteSearch, setNoteSearch] = useState("");
  const cloudData = useMemo<CloudWorkspace>(() => ({
    notes, games, events, grades, dark, accent, compact, dashboardOrder, hiddenWidgets
  }), [notes, games, events, grades, dark, accent, compact, dashboardOrder, hiddenWidgets]);


  const filteredNotes = useMemo(() => notes.filter(n => (n.title + n.body + n.tag).toLowerCase().includes(noteSearch.toLowerCase())), [notes, noteSearch]);
  const upcoming = [...events].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time)).slice(0, 4);
  const selected = notes.find(n => n.id === selectedNote) ?? null;
  const globalResults = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    return [
      ...notes.filter(n => (n.title + " " + n.body + " " + n.tag).toLowerCase().includes(term)).map(n => ({ id: n.id, title: n.title, detail: "Bloc-notes · " + n.tag, page: "notes" as Page })),
      ...games.filter(g => (g.title + " " + g.platform + " " + g.status).toLowerCase().includes(term)).map(g => ({ id: g.id, title: g.title, detail: "Jeux · " + g.platform, page: "games" as Page })),
      ...grades.filter(g => (g.subject + " " + g.title).toLowerCase().includes(term)).map(g => ({ id: g.id, title: g.subject + " — " + g.title, detail: "Notes scolaires · " + g.score + "/" + g.maxScore, page: "grades" as Page })),
      ...events.filter(ev => (ev.title + " " + ev.category).toLowerCase().includes(term)).map(ev => ({ id: ev.id, title: ev.title, detail: "Agenda · " + ev.date, page: "agenda" as Page }))
    ].slice(0, 7);
  }, [query, notes, games, grades, events]);

  function downloadBackup() {
    const backup = { version: 1, exportedAt: new Date().toISOString(), notes, games, events, grades, dark, accent, compact, dashboardOrder, hiddenWidgets };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = "mini-web-sauvegarde-" + today + ".json"; link.click();
    URL.revokeObjectURL(url);
  }
  async function restoreBackup(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || !Array.isArray(data.notes) || !Array.isArray(data.games) || !Array.isArray(data.events) || !Array.isArray(data.grades)) throw new Error("Format invalide");
      if (!window.confirm("Restaurer cette sauvegarde ? Les données actuelles de ces modules seront remplacées.")) { e.target.value = ""; return; }
      setNotes(data.notes); setGames(data.games); setEvents(data.events); setGrades(data.grades);
      if (typeof data.dark === "boolean") setDark(data.dark);
      if (typeof data.accent === "string" && /^#[0-9a-f]{6}$/i.test(data.accent)) setAccent(data.accent);
      if (typeof data.compact === "boolean") setCompact(data.compact);
      if (Array.isArray(data.dashboardOrder) && data.dashboardOrder.every((item: unknown) => ["welcome", "stats", "notes", "agenda", "quick"].includes(String(item)))) setDashboardOrder([...new Set(data.dashboardOrder)] as DashboardWidget[]);
      if (Array.isArray(data.hiddenWidgets)) setHiddenWidgets(data.hiddenWidgets.filter((item: unknown) => ["welcome", "stats", "notes", "agenda", "quick"].includes(String(item))));
      window.alert("Sauvegarde restaurée.");
    } catch { window.alert("Impossible de lire cette sauvegarde. Vérifie le fichier JSON."); }
    e.target.value = "";
  }
  function resetWorkspace() {
    if (!window.confirm("Réinitialiser les notes, jeux, événements et évaluations ? Cette action est irréversible sans sauvegarde.")) return;
    setNotes([]); setGames([]); setEvents([]); setGrades([]);
  }

  function openNewNote() {
    const draft = { id: Date.now(), title: "Nouvelle note", body: "", tag: "Personnel", updated: today };
    setNotes(prev => [draft, ...prev]); setSelectedNote(draft.id); setNoteDraft(draft);
  }
  function saveNote() {
    if (!noteDraft) return;
    setNotes(prev => prev.map(n => n.id === noteDraft.id ? { ...noteDraft, updated: today } : n));
    setNoteDraft(null);
  }
  function addGame(e: FormEvent) {
    e.preventDefault(); if (!gameDraft.title.trim()) return;
    setGames(prev => [{ ...gameDraft, id: Date.now() }, ...prev]); setGameDraft({ title: "", platform: "PC", status: "À faire", rating: 0 }); setShowGameForm(false);
  }
  function addGrade(e: FormEvent) {
    e.preventDefault();
    const score = Number(gradeDraft.score);
    const maxScore = Number(gradeDraft.maxScore);
    const coefficient = Number(gradeDraft.coefficient);
    if (!gradeDraft.subject.trim() || !gradeDraft.title.trim() || !Number.isFinite(score) || !Number.isFinite(maxScore) || !Number.isFinite(coefficient) || maxScore <= 0 || score < 0 || score > maxScore || coefficient <= 0) return;
    setGrades(prev => [{ id: Date.now(), subject: gradeDraft.subject.trim(), title: gradeDraft.title.trim(), score, maxScore, coefficient, date: gradeDraft.date }, ...prev]);
    setGradeDraft({ subject: "", title: "", score: "15", maxScore: "20", coefficient: "1", date: today });
    setShowGradeForm(false);
  }
  function addEvent(e: FormEvent) {
    e.preventDefault(); if (!eventDraft.title.trim()) return;
    setEvents(prev => [...prev, { ...eventDraft, id: Date.now() }]); setEventDraft({ title: "", date: today, time: "18:00", category: "Personnel" }); setShowEventForm(false);
  }
  function importAudio(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    const added = files.filter(f => f.type.startsWith("audio/")).map(f => ({ id: Date.now() + Math.random(), title: f.name.replace(/\\.[^.]+$/, ""), artist: "Fichier local", url: URL.createObjectURL(f), fileName: f.name }));
    setTracks(prev => [...prev, ...added]);
  }
  function playTrack(track: Track) {
    if (!audioRef.current) return;
    if (playing === track.id) { audioRef.current.pause(); setPlaying(null); return; }
    audioRef.current.src = track.url; audioRef.current.play().then(() => setPlaying(track.id)).catch(() => setPlaying(null)); setAudioName(track.title);
  }


  function moveDashboardWidget(widget: DashboardWidget, target: DashboardWidget) {
    if (widget === target) return;
    setDashboardOrder(current => {
      const order = [...current];
      const from = order.indexOf(widget);
      const to = order.indexOf(target);
      if (from < 0 || to < 0) return current;
      order.splice(from, 1);
      order.splice(to, 0, widget);
      return order;
    });
  }
  function shiftDashboardWidget(widget: DashboardWidget, direction: -1 | 1) {
    setDashboardOrder(current => {
      const order = [...current];
      const index = order.indexOf(widget);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= order.length) return current;
      [order[index], order[next]] = [order[next], order[index]];
      return order;
    });
  }
  function toggleDashboardWidget(widget: DashboardWidget) {
    setHiddenWidgets(current => current.includes(widget) ? current.filter(item => item !== widget) : [...current, widget]);
  }
  function renderDashboardWidget(widget: DashboardWidget) {
    if (widget === "welcome") return <section className="welcome-card"><div className="welcome-copy"><div className="welcome-tag"><Sparkles size={13}/> TON TABLEAU DE BORD</div><h2>Bienvenue dans<br/><span>ton petit coin d'Internet.</span></h2><p>Tout ce qui compte pour toi, organisé simplement.</p><button className="welcome-button" onClick={() => setPage("notes")}>Explorer mon espace <ArrowUpRight size={16}/></button></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="planet"><Command size={48}/></div><div className="float-card float-note"><BookOpen size={17}/><span>Idées</span></div><div className="float-card float-game"><Gamepad2 size={18}/><span>Play</span></div><div className="float-card float-music"><Music2 size={17}/><span>Music</span></div></div></section>;
    if (widget === "stats") return <div className="stats-grid"><Stat icon={<BookOpen/>} label="Notes" value={notes.length.toString()} hint="dans ton espace" color="violet"/><Stat icon={<Gamepad2/>} label="Jeux" value={games.length.toString()} hint="dans ta collection" color="orange"/><Stat icon={<ListMusic/>} label="Morceaux" value={tracks.length.toString()} hint="importés localement" color="green"/><Stat icon={<CalendarDays/>} label="Événements" value={events.length.toString()} hint="dans ton agenda" color="blue"/></div>;
    if (widget === "notes") return <section className="panel recent-panel"><PanelTitle title="Notes récentes" subtitle="Tes dernières idées" action="Voir tout" onAction={() => setPage("notes")}/>{notes.slice(0,3).map(n => <button className="recent-note" key={n.id} onClick={() => {setSelectedNote(n.id);setPage("notes");}}><div className="note-symbol"><BookOpen size={17}/></div><div className="recent-note-text"><strong>{n.title}</strong><span>{n.body.replace(/\n/g," ").slice(0,65) || "Note vide"}</span></div><small>{n.updated}</small><ArrowUpRight size={15}/></button>)}{notes.length === 0 && <Empty text="Aucune note pour le moment."/>}</section>;
    if (widget === "agenda") return <section className="panel agenda-panel"><PanelTitle title="À venir" subtitle="Les prochains rendez-vous" action="Ouvrir l'agenda" onAction={() => setPage("agenda")}/>{upcoming.map(ev => <div className="event-row" key={ev.id}><div className="event-date"><strong>{new Date(ev.date+"T12:00:00").getDate()}</strong><span>{new Intl.DateTimeFormat("fr-FR",{month:"short"}).format(new Date(ev.date+"T12:00:00"))}</span></div><div className="event-info"><strong>{ev.title}</strong><span><Clock3 size={12}/>{ev.time} · {ev.category}</span></div></div>)}{upcoming.length === 0 && <Empty text="Ton agenda est libre. Profites-en !"/>}</section>;
    return <div className="quick-grid"><Quick icon={<Gamepad2/>} title="Ajouter un jeu" desc="Compléter ta collection" onClick={() => {setPage("games");setShowGameForm(true);}}/><Quick icon={<Music2/>} title="Importer de la musique" desc="Écouter tes fichiers audio" onClick={() => setPage("music")}/><Quick icon={<CalendarDays/>} title="Planifier un moment" desc="Ajouter un événement" onClick={() => {setPage("agenda");setShowEventForm(true);}}/></div>;
  }
  return <div className={(dark ? "app dark" : "app light") + (compact ? " compact" : "")} style={{ "--accent": accent, "--accent2": accent } as CSSProperties}>
    <aside className={sidebarOpen ? "sidebar" : "sidebar collapsed"}>
      <div className="brand"><div className="brand-mark"><Command size={19}/></div>{sidebarOpen && <div><strong>mini<span>web</span></strong><small>TON ESPACE PERSONNEL</small></div>}<button className="icon-btn sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} title="Réduire le menu">{sidebarOpen ? <PanelLeftClose size={17}/> : <PanelLeftOpen size={17}/>}</button></div>
      {sidebarOpen && <div className="side-label">ESPACE DE TRAVAIL</div>}
      <nav className="nav-list">{nav.map(item => <button key={item.id} className={page === item.id ? "nav-item active" : "nav-item"} onClick={() => setPage(item.id)} title={item.label}><item.icon size={18}/>{sidebarOpen && <span>{item.label}</span>}{sidebarOpen && item.id === "notes" && <em>{notes.length}</em>}</button>)}</nav>
      {sidebarOpen && <div className="sidebar-bottom"><div className="storage-card"><div className="storage-icon"><Sparkles size={16}/></div><strong>Ton mini-univers</strong><p>Un seul endroit pour tout retrouver.</p><div className="storage-line"><span/></div><small>Version de démarrage · 0.1</small></div><button className="profile"><div className="avatar">M</div><div><strong>Mon espace</strong><small>Personnel</small></div><MoreHorizontal size={17}/></button></div>}
    </aside>

    <main className="main">
      <header className="topbar"><div className="crumb"><span>Mon Mini-Web</span><span className="slash">/</span><strong>{nav.find(n => n.id === page)?.label}</strong></div><div className="top-actions"><div className="search-global"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher partout..." /><kbd>⌘ K</kbd>{query.trim() && <div className="global-results">{globalResults.length ? globalResults.map(result => <button key={result.page + result.id} onClick={() => { if (result.page === "notes") setSelectedNote(result.id); setPage(result.page); setQuery(""); }}><strong>{result.title}</strong><span>{result.detail}</span></button>) : <p>Aucun résultat trouvé.</p>}</div>}</div><button className="icon-btn theme-btn" onClick={() => setDark(!dark)} title="Changer de thème">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><div className="avatar small-avatar">M</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow"><span className="live-dot"/>{dateLabel}</div><h1>{titles[page]}</h1><p>{page === "home" ? "Retrouve tes projets, tes idées et tes activités au même endroit." : page === "notes" ? "Capture tes idées avant qu'elles ne s'envolent." : page === "games" ? "Garde une trace de tes aventures et de tes prochains jeux." : page === "music" ? "Ta bibliothèque musicale, réunie ici." : page === "grades" ? "Suis tes évaluations et ta moyenne au même endroit." : "Ne perds plus le fil de tes journées."}</p></div>{page === "home" && <button className="primary-btn" onClick={openNewNote}><Plus size={17}/> Nouvelle note</button>}</div>

        {page === "home" && <div className="dashboard dashboard-custom">
          {dashboardOrder.filter(widget => !hiddenWidgets.includes(widget)).map(widget => <div key={widget} className={"dashboard-widget widget-" + widget} draggable onDragStart={() => setDraggingWidget(widget)} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (draggingWidget) moveDashboardWidget(draggingWidget, widget); setDraggingWidget(null); }} onDragEnd={() => setDraggingWidget(null)}>{renderDashboardWidget(widget)}</div>)}
          {dashboardOrder.every(widget => hiddenWidgets.includes(widget)) && <section className="panel dashboard-empty"><Sparkles size={22}/><strong>Ton tableau de bord est vide.</strong><span>Réactive des widgets dans les paramètres.</span><button className="primary-btn" onClick={() => setPage("settings")}>Personnaliser</button></section>}
        </div>}

        {page === "notes" && <div className="notes-layout"><section className="panel notes-list"><div className="list-toolbar"><div className="field-search"><Search size={15}/><input value={noteSearch} onChange={e=>setNoteSearch(e.target.value)} placeholder="Chercher une note"/></div><button className="square-add" onClick={openNewNote}><Plus size={18}/></button></div><div className="notes-items">{filteredNotes.map(n=><button key={n.id} className={selectedNote===n.id?"note-list-item selected":"note-list-item"} onClick={()=>{setSelectedNote(n.id);setNoteDraft(null);}}><div className="note-item-top"><span className="tag">{n.tag}</span><small>{n.updated}</small></div><strong>{n.title}</strong><p>{n.body.slice(0,78) || "Note vide"}</p></button>)}{filteredNotes.length===0&&<Empty text="Aucune note trouvée."/>}</div></section><section className="panel editor-panel">{selected ? <><div className="editor-toolbar"><span><span className="saved-dot"/>{noteDraft ? "Modifications en cours" : "Enregistré localement"}</span><div><button className="icon-btn" onClick={()=>setNoteDraft({...selected})} title="Modifier"><Pencil size={16}/></button><button className="icon-btn danger" onClick={()=>{setNotes(prev=>prev.filter(n=>n.id!==selected.id));setSelectedNote(notes.find(n=>n.id!==selected.id)?.id??null);setNoteDraft(null);}} title="Supprimer"><Trash2 size={16}/></button></div></div>{noteDraft ? <div className="editor-fields"><input className="title-input" value={noteDraft.title} onChange={e=>setNoteDraft({...noteDraft,title:e.target.value})}/><input className="tag-input" value={noteDraft.tag} onChange={e=>setNoteDraft({...noteDraft,tag:e.target.value})} placeholder="Catégorie"/><textarea value={noteDraft.body} onChange={e=>setNoteDraft({...noteDraft,body:e.target.value})} placeholder="Écris librement..."/><button className="primary-btn" onClick={saveNote}><Check size={16}/> Enregistrer</button></div> : <div className="note-preview"><span className="tag">{selected.tag}</span><h2>{selected.title}</h2><p className="preview-date">Modifié le {selected.updated}</p><div className="preview-body">{selected.body || "Cette note est vide. Clique sur le crayon pour la modifier."}</div><button className="outline-btn" onClick={()=>setNoteDraft({...selected})}><Pencil size={15}/> Modifier la note</button></div>}</> : <Empty text="Sélectionne une note ou crée-en une nouvelle."/>}</section></div>}

        {page === "games" && <section className="panel module-panel"><div className="module-toolbar"><div><h2>Bibliothèque de jeux</h2><p>{games.length} jeu(x) enregistré(s)</p></div><button className="primary-btn" onClick={()=>setShowGameForm(!showGameForm)}><Plus size={16}/> Ajouter un jeu</button></div>{showGameForm&&<form className="inline-form" onSubmit={addGame}><input autoFocus placeholder="Nom du jeu" value={gameDraft.title} onChange={e=>setGameDraft({...gameDraft,title:e.target.value})}/><select value={gameDraft.platform} onChange={e=>setGameDraft({...gameDraft,platform:e.target.value})}><option>PC</option><option>PlayStation</option><option>Xbox</option><option>Nintendo Switch</option><option>Mobile</option><option>Autre</option></select><select value={gameDraft.status} onChange={e=>setGameDraft({...gameDraft,status:e.target.value})}><option>À faire</option><option>En cours</option><option>Terminé</option><option>En pause</option></select><button className="primary-btn" type="submit">Ajouter</button><button className="icon-btn" type="button" onClick={()=>setShowGameForm(false)}><X size={17}/></button></form>}<div className="game-grid">{games.map(g=><article className="game-card" key={g.id}><div className="game-cover"><Gamepad2 size={34}/><span>{g.platform}</span></div><div className="game-card-body"><div className="game-title-row"><strong>{g.title}</strong><button className="icon-btn danger" onClick={()=>setGames(prev=>prev.filter(x=>x.id!==g.id))}><Trash2 size={15}/></button></div><div className="game-meta"><span className={"status "+(g.status==="Terminé"?"done":g.status==="En cours"?"progress":"todo")}>{g.status}</span><span className="rating"><Star size={13} fill="currentColor"/>{g.rating ? g.rating+"/10" : "À noter"}</span></div></div></article>)}{games.length===0&&<Empty text="Ta collection n'attend que son premier jeu."/>}</div></section>}

        {page === "music" && <section className="panel module-panel music-module"><div className="module-toolbar"><div><h2>Bibliothèque musicale</h2><p>Les fichiers restent sur ton appareil et ne sont pas envoyés sur un serveur.</p></div><label className="primary-btn upload-btn"><Upload size={16}/> Importer des fichiers<input type="file" accept="audio/*" multiple onChange={importAudio}/></label></div><div className="music-hero"><div className="vinyl"><div/></div><div><span className="eyebrow">TON ESPACE SONORE</span><h2>À toi de choisir<br/>la bande-son.</h2><p>Importe tes fichiers audio pour les écouter ici.</p></div></div><div className="track-heading"><h3>Tous les morceaux</h3><span>{tracks.length} titre(s)</span></div>{tracks.length===0?<Empty text="Aucun morceau pour l'instant. Importe des fichiers MP3, WAV ou autres formats audio."/>:<div className="track-list">{tracks.map((t,i)=><div className="track-row" key={t.id}><span className="track-number">{String(i+1).padStart(2,"0")}</span><div className="track-art"><Music2 size={17}/></div><div className="track-details"><strong>{t.title}</strong><span>{t.artist}</span></div><button className="play-btn" onClick={()=>playTrack(t)}>{playing===t.id?<Pause size={16}/>:<Play size={16}/>}</button><button className="icon-btn danger" onClick={()=>{if(playing===t.id){audioRef.current?.pause();setPlaying(null);}setTracks(prev=>prev.filter(x=>x.id!==t.id));URL.revokeObjectURL(t.url);}}><Trash2 size={15}/></button></div>)}</div>}<audio ref={audioRef} onEnded={()=>setPlaying(null)} onPause={()=>setPlaying(null)} controls className="audio-player" /></section>}

        {page === "grades" && <section className="panel module-panel grades-module"><div className="module-toolbar"><div><h2>Carnet de notes</h2><p>Enregistre tes évaluations et suis ta moyenne pondérée.</p></div><button className="primary-btn" onClick={()=>setShowGradeForm(!showGradeForm)}><Plus size={16}/> Ajouter une note</button></div><div className="grade-summary"><div><span>MOYENNE GÉNÉRALE</span><strong>{grades.length ? (grades.reduce((sum,g)=>sum+(g.score/g.maxScore*20)*g.coefficient,0)/grades.reduce((sum,g)=>sum+g.coefficient,0)).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+"/20" : "—"}</strong><small>{grades.length} évaluation(s) enregistrée(s)</small></div><div className="grade-summary-icon"><GraduationCap size={30}/></div></div>{showGradeForm&&<form className="inline-form grade-form" onSubmit={addGrade}><input required placeholder="Matière (ex. Mathématiques)" value={gradeDraft.subject} onChange={e=>setGradeDraft({...gradeDraft,subject:e.target.value})}/><input required placeholder="Évaluation (ex. Contrôle chapitre 2)" value={gradeDraft.title} onChange={e=>setGradeDraft({...gradeDraft,title:e.target.value})}/><label className="grade-field"><span>Note obtenue</span><input required type="number" min="0" step="0.25" value={gradeDraft.score} onChange={e=>setGradeDraft({...gradeDraft,score:e.target.value})}/></label><label className="grade-field"><span>Sur</span><input required type="number" min="0.25" step="0.25" value={gradeDraft.maxScore} onChange={e=>setGradeDraft({...gradeDraft,maxScore:e.target.value})}/></label><label className="grade-field"><span>Coefficient</span><input required type="number" min="0.1" step="0.1" value={gradeDraft.coefficient} onChange={e=>setGradeDraft({...gradeDraft,coefficient:e.target.value})}/></label><input required type="date" value={gradeDraft.date} onChange={e=>setGradeDraft({...gradeDraft,date:e.target.value})}/><button className="primary-btn" type="submit">Enregistrer</button></form>}<div className="grade-list">{grades.map(g=><article className="grade-row" key={g.id}><div className="grade-subject-icon"><BookOpen size={17}/></div><div className="grade-details"><strong>{g.subject}</strong><span>{g.title} · Coef. {g.coefficient} · {new Intl.DateTimeFormat("fr-FR").format(new Date(g.date+"T12:00:00"))}</span></div><strong className="grade-score">{g.score.toLocaleString("fr-FR")}/{g.maxScore.toLocaleString("fr-FR")}</strong><span className="grade-normalized">{(g.score/g.maxScore*20).toLocaleString("fr-FR",{maximumFractionDigits:2})}/20</span><button className="icon-btn danger" title="Supprimer cette note" onClick={()=>setGrades(prev=>prev.filter(x=>x.id!==g.id))}><Trash2 size={15}/></button></article>)}{grades.length===0&&<Empty text="Ton carnet est vide. Ajoute ta première évaluation pour commencer à suivre ta moyenne."/>}</div></section>}

        {page === "agenda" && <CalendarView events={events} onDelete={id => setEvents(prev => prev.filter(event => event.id !== id))} onAdd={() => setShowEventForm(!showEventForm)} showForm={showEventForm} eventDraft={eventDraft} setEventDraft={setEventDraft} onSubmit={addEvent} />}

        {page === "settings" && <section className="settings-layout">
          <CloudSyncPanel
            data={cloudData}
            onBackup={downloadBackup}
            onApply={remote => {
              setNotes(remote.notes as Note[]);
              setGames(remote.games as Game[]);
              setEvents(remote.events as EventItem[]);
              setGrades(remote.grades as Grade[]);
              setDark(remote.dark);
              if (/^#[0-9a-f]{6}$/i.test(remote.accent)) setAccent(remote.accent);
              setCompact(remote.compact);
              const allowedWidgets: DashboardWidget[] = ["welcome", "stats", "notes", "agenda", "quick"];
              setDashboardOrder(remote.dashboardOrder.filter((item): item is DashboardWidget => allowedWidgets.includes(item as DashboardWidget)));
              setHiddenWidgets(remote.hiddenWidgets.filter((item): item is DashboardWidget => allowedWidgets.includes(item as DashboardWidget)));
            }}
          />

          <article className="panel settings-card"><div className="settings-card-heading"><div className="settings-icon"><SlidersHorizontal size={18}/></div><div><h2>Apparence</h2><p>Adapte les couleurs et la présentation à tes goûts.</p></div></div><div className="settings-group"><strong>Couleur principale</strong><div className="accent-options">{[{name:"Lavande",value:"#a58bfa"},{name:"Bleu",value:"#62a8f5"},{name:"Menthe",value:"#58c9a5"},{name:"Corail",value:"#f08b78"},{name:"Rose",value:"#e68bb8"},{name:"Ambre",value:"#e6ad58"}].map(c=><button key={c.value} className={accent===c.value?"accent-swatch selected":"accent-swatch"} style={{background:c.value}} onClick={()=>setAccent(c.value)} title={c.name} aria-label={c.name}/>)}</div></div>
          <div className="settings-group"><strong>Thème</strong><div className="settings-choice-row"><button className={!dark?"choice-btn selected":"choice-btn"} onClick={()=>setDark(false)}><Sun size={16}/> Clair</button><button className={dark?"choice-btn selected":"choice-btn"} onClick={()=>setDark(true)}><Moon size={16}/> Sombre</button></div></div>
          <div className="settings-group"><strong>Densité d’affichage</strong><div className="settings-choice-row"><button className={!compact?"choice-btn selected":"choice-btn"} onClick={()=>setCompact(false)}>Confortable</button><button className={compact?"choice-btn selected":"choice-btn"} onClick={()=>setCompact(true)}>Compacte</button></div><small>Le mode compact réduit légèrement les espacements.</small></div></article>
          <article className="panel settings-card dashboard-settings"><div className="settings-card-heading"><div className="settings-icon"><LayoutDashboard size={18}/></div><div><h2>Tableau de bord</h2><p>Choisis les blocs visibles et organise leur ordre. Tu peux aussi les déplacer directement depuis l'accueil.</p></div></div><div className="dashboard-widget-settings">{dashboardOrder.map((widget,index) => <div className="dashboard-widget-setting" key={widget}><span className="widget-grip"><GripVertical size={16}/></span><div className="widget-setting-name"><strong>{dashboardLabels[widget]}</strong><small>{hiddenWidgets.includes(widget) ? "Masqué sur l'accueil" : "Visible sur l'accueil"}</small></div><button className="icon-btn" onClick={() => shiftDashboardWidget(widget,-1)} disabled={index===0} title="Monter"><ChevronUp size={16}/></button><button className="icon-btn" onClick={() => shiftDashboardWidget(widget,1)} disabled={index===dashboardOrder.length-1} title="Descendre"><ChevronDown size={16}/></button><button className="icon-btn" onClick={() => toggleDashboardWidget(widget)} title={hiddenWidgets.includes(widget) ? "Afficher" : "Masquer"}>{hiddenWidgets.includes(widget) ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>)}</div><div className="settings-action"><div><strong>Disposition d'origine</strong><small>Réaffiche tous les blocs dans leur ordre initial.</small></div><button className="outline-btn" onClick={() => {setDashboardOrder(defaultDashboardOrder);setHiddenWidgets([]);}}>Réinitialiser</button></div></article>
          <article className="panel settings-card"><div className="settings-card-heading"><div className="settings-icon"><Activity size={18}/></div><div><h2>Données personnelles</h2><p>Garde une copie de ton espace et restaure-la quand tu veux.</p></div></div>
          <div className="settings-action"><div><strong>Exporter mes données</strong><small>Télécharge notes, jeux, agenda, évaluations et préférences au format JSON.</small></div><button className="primary-btn" onClick={downloadBackup}><ArrowDownRight size={16}/> Exporter</button></div>
          <div className="settings-action"><div><strong>Importer une sauvegarde</strong><small>Remplace les données actuelles par celles d’un fichier JSON Mini-Web.</small></div><button className="outline-btn" onClick={()=>backupInputRef.current?.click()}><Upload size={15}/> Importer</button><input ref={backupInputRef} type="file" accept="application/json,.json" hidden onChange={restoreBackup}/></div>
          <div className="settings-action danger-zone"><div><strong>Réinitialiser les données</strong><small>Efface les notes, jeux, événements et évaluations enregistrés dans ce navigateur.</small></div><button className="outline-btn danger" onClick={resetWorkspace}><Trash2 size={15}/> Réinitialiser</button></div>
          <p className="settings-note"><Check size={14}/> Tes données restent stockées localement dans ce navigateur. L’export est recommandé avant tout changement d’appareil.</p></article>
          <article className="panel settings-card">
            <div className="settings-card-heading"><div className="settings-icon"><Command size={18}/></div><div><h2>Installer sur tes appareils</h2><p>Utilise Mon Mini-Web comme une application, sans passer par un magasin d'applications.</p></div></div>
            <div className="settings-group"><strong>Ordinateur Windows / Mac</strong><small>Ouvre Mon Mini-Web dans Chrome ou Edge, puis utilise l'option « Installer Mon Mini-Web » dans le menu du navigateur ou l'icône d'installation près de la barre d'adresse.</small></div>
            <div className="settings-group"><strong>Android</strong><small>Ouvre le lien dans Chrome, touche le menu ⋮ puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».</small></div>
            <div className="settings-group"><strong>iPhone / iPad</strong><small>Ouvre le lien dans Safari, touche Partager puis « Sur l'écran d'accueil ».</small></div>
            <p className="settings-note"><Check size={14}/> L'installation sera proposée lorsque la version en ligne sera publiée en HTTPS. Cette étape ne synchronise pas encore tes données entre appareils.</p>
          </article>
        </section>}

        <footer className="footer"><span>MON MINI-WEB <b>·</b> FAIT POUR TON QUOTIDIEN</span><span>Données enregistrées sur cet appareil <span className="saved-dot"/></span></footer>
      </div>
    </main>
  </div>;
}

function Stat({icon,label,value,hint,color}:{icon:ReactNode;label:string;value:string;hint:string;color:string}) {
  return <div className="stat-card"><div className={"stat-icon "+color}>{icon}</div><div><span>{label}</span><strong>{value}</strong><small>{hint}</small></div><ArrowDownRight className="stat-arrow" size={16}/></div>;
}
function PanelTitle({title,subtitle,action,onAction}:{title:string;subtitle:string;action:string;onAction:()=>void}) {
  return <div className="panel-title"><div><h3>{title}</h3><p>{subtitle}</p></div><button onClick={onAction}>{action} <ArrowUpRight size={14}/></button></div>;
}
function Empty({text}:{text:string}) { return <div className="empty-state"><div><Sparkles size={20}/></div><p>{text}</p></div>; }
function Quick({icon,title,desc,onClick}:{icon:ReactNode;title:string;desc:string;onClick:()=>void}) {
  return <button className="quick-card" onClick={onClick}><div>{icon}</div><span><strong>{title}</strong><small>{desc}</small></span><ArrowUpRight size={16}/></button>;
}