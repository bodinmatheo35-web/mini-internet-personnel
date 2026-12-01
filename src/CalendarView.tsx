import { useMemo, useState, type FormEvent } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Plus, Trash2 } from "lucide-react";

type CalendarEvent = { id: number; title: string; date: string; time: string; category: string };
type Draft = { title: string; date: string; time: string; category: string };
type Props = {
  events: CalendarEvent[];
  onDelete: (id: number) => void;
  onAdd: () => void;
  showForm: boolean;
  eventDraft: Draft;
  setEventDraft: (draft: Draft) => void;
  onSubmit: (event: FormEvent) => void;
};

const pad = (value: number) => String(value).padStart(2, "0");
const iso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const startOfWeek = (date: Date) => {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
};
const dayLabel = (date: Date) => new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric" }).format(date);
const fullDate = (date: Date) => new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);

export default function CalendarView({ events, onDelete, onAdd, showForm, eventDraft, setEventDraft, onSubmit }: Props) {
  const [mode, setMode] = useState<"Mois" | "Semaine" | "Jour">("Mois");
  const [cursor, setCursor] = useState(() => new Date());
  const monthTitle = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(cursor);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = startOfWeek(cursor);
    date.setDate(date.getDate() + index);
    return date;
  }), [cursor]);
  const monthDays = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const start = startOfWeek(first);
    const count = Math.ceil(((((first.getDay() + 6) % 7) + new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()) / 7)) * 7;
    return Array.from({ length: Math.max(35, count) }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [cursor]);
  const sortedEvents = useMemo(() => [...events].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [events]);
  const eventsFor = (date: Date) => sortedEvents.filter(event => event.date === iso(date));
  const move = (direction: number) => setCursor(current => {
    const next = new Date(current);
    if (mode === "Mois") next.setMonth(next.getMonth() + direction);
    else next.setDate(next.getDate() + direction * (mode === "Semaine" ? 7 : 1));
    return next;
  });

  return <section className="panel module-panel calendar-module">
    <div className="module-toolbar">
      <div><h2>Ton planning</h2><p>Visualise tes rendez-vous par mois, semaine ou journée.</p></div>
      <button className="primary-btn" onClick={onAdd}><Plus size={16}/> Nouvel événement</button>
    </div>
    {showForm && <form className="inline-form event-form" onSubmit={onSubmit}>
      <input required placeholder="Titre de l'événement" value={eventDraft.title} onChange={event => setEventDraft({ ...eventDraft, title: event.target.value })}/>
      <input required type="date" value={eventDraft.date} onChange={event => setEventDraft({ ...eventDraft, date: event.target.value })}/>
      <input required type="time" value={eventDraft.time} onChange={event => setEventDraft({ ...eventDraft, time: event.target.value })}/>
      <select value={eventDraft.category} onChange={event => setEventDraft({ ...eventDraft, category: event.target.value })}><option>Personnel</option><option>Études</option><option>Loisirs</option><option>Travail</option></select>
      <button className="primary-btn" type="submit">Ajouter</button>
    </form>}
    <div className="calendar-toolbar">
      <div className="calendar-navigation">
        <button className="icon-btn" onClick={() => move(-1)} aria-label="Période précédente"><ChevronLeft size={18}/></button>
        <button className="outline-btn" onClick={() => setCursor(new Date())}>Aujourd'hui</button>
        <button className="icon-btn" onClick={() => move(1)} aria-label="Période suivante"><ChevronRight size={18}/></button>
        <h2>{mode === "Mois" ? monthTitle : mode === "Semaine" ? `Semaine du ${dayLabel(weekDays[0])}` : fullDate(cursor)}</h2>
      </div>
      <div className="calendar-modes">{(["Mois", "Semaine", "Jour"] as const).map(item => <button key={item} className={mode === item ? "choice-btn selected" : "choice-btn"} onClick={() => setMode(item)}>{item}</button>)}</div>
    </div>
    {mode === "Mois" && <div className="month-grid">
      {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map(day => <div className="month-weekday" key={day}>{day}</div>)}
      {monthDays.map(date => <div key={iso(date)} className={"month-cell" + (date.getMonth() !== cursor.getMonth() ? " outside" : "") + (iso(date) === iso(new Date()) ? " today" : "")}>
        <div className="month-day-number">{date.getDate()}</div>
        <div className="month-events">{eventsFor(date).slice(0, 3).map(event => <div className="month-event" key={event.id} title={event.title}><span>{event.time}</span> {event.title}</div>)}{eventsFor(date).length > 3 && <small>+{eventsFor(date).length - 3} autre(s)</small>}</div>
      </div>)}
    </div>}
    {mode === "Semaine" && <div className="week-grid">{weekDays.map(date => <section className={"week-column" + (iso(date) === iso(new Date()) ? " today" : "")} key={iso(date)}>
      <h3>{dayLabel(date)}</h3>{eventsFor(date).map(event => <div className="calendar-event-card" key={event.id}><strong>{event.time}</strong><span>{event.title}</span><small>{event.category}</small></div>)}{eventsFor(date).length === 0 && <span className="calendar-no-event">Libre</span>}
    </section>)}</div>}
    {mode === "Jour" && <div className="day-agenda"><div className="day-agenda-heading"><CalendarDays size={18}/><strong>{fullDate(cursor)}</strong><span>{eventsFor(cursor).length} événement(s)</span></div>
      {eventsFor(cursor).length ? eventsFor(cursor).map(event => <div className="agenda-item" key={event.id}><div className="agenda-time"><strong>{event.time}</strong><span>{event.category}</span></div><div className="agenda-color-bar"/><div className="agenda-event-text"><strong>{event.title}</strong><span>{event.category}</span></div><button className="icon-btn danger" onClick={() => onDelete(event.id)} aria-label="Supprimer l'événement"><Trash2 size={16}/></button></div>) : <div className="calendar-empty">Aucun événement prévu ce jour.</div>}
    </div>}
    <div className="calendar-upcoming"><h3><Clock3 size={15}/> Prochains événements</h3>
      {sortedEvents.filter(event => event.date >= iso(new Date())).slice(0, 5).map(event => <div className="calendar-upcoming-row" key={event.id}><span>{new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(new Date(event.date + "T12:00:00"))} · {event.time}</span><strong>{event.title}</strong><small>{event.category}</small><button className="icon-btn danger" onClick={() => onDelete(event.id)} aria-label="Supprimer l'événement"><Trash2 size={15}/></button></div>)}
      {sortedEvents.filter(event => event.date >= iso(new Date())).length === 0 && <p className="calendar-empty">Aucun événement à venir. Ajoute un rendez-vous pour commencer.</p>}
    </div>
  </section>;
}
