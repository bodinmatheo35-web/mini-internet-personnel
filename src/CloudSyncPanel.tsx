import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { Cloud, CloudOff, Github, RefreshCw, ShieldCheck, Upload, Download, LogOut, AlertTriangle, CheckCircle2 } from "lucide-react";
import { supabase } from "./lib/supabase";

export type CloudWorkspace = {
  notes: unknown[];
  games: unknown[];
  events: unknown[];
  grades: unknown[];
  dark: boolean;
  accent: string;
  compact: boolean;
  dashboardOrder: string[];
  hiddenWidgets: string[];
};

type RemoteWorkspace = { data: CloudWorkspace; version: number; updated_at: string };
type Props = {
  data: CloudWorkspace;
  onApply: (data: CloudWorkspace) => void;
  onBackup: () => void;
};

function isWorkspace(value: unknown): value is CloudWorkspace {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return Array.isArray(item.notes) && Array.isArray(item.games) &&
    Array.isArray(item.events) && Array.isArray(item.grades) &&
    typeof item.dark === "boolean" && typeof item.accent === "string" &&
    typeof item.compact === "boolean" && Array.isArray(item.dashboardOrder) &&
    Array.isArray(item.hiddenWidgets);
}

export default function CloudSyncPanel({ data, onApply, onBackup }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [remote, setRemote] = useState<RemoteWorkspace | null>(null);
  const [mode, setMode] = useState<"signed-out" | "empty" | "choose" | "ready" | "conflict">("signed-out");
  const [version, setVersion] = useState<number | null>(null);
  const [syncEnabled, setSyncEnabled] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const lastSyncedPayload = useRef("");

  const payload = useMemo(() => JSON.stringify(data), [data]);

  const loadRemote = useCallback(async (activeSession: Session) => {
    if (!supabase) return;
    setLoading(true);
    setError("");
    setMessage("");
    setSyncEnabled(false);
    const { data: row, error: readError } = await supabase
      .from("user_workspaces")
      .select("data, version, updated_at")
      .eq("user_id", activeSession.user.id)
      .maybeSingle();
    if (readError) {
      setError("Impossible de lire ton espace cloud. Vérifie la configuration Supabase et les règles de sécurité.");
      setMode("signed-out");
      setLoading(false);
      return;
    }
    if (!row) {
      setRemote(null);
      setVersion(0);
      setMode("empty");
    } else if (isWorkspace(row.data)) {
      const current = row as RemoteWorkspace;
      setRemote(current);
      setVersion(Number(current.version));
      setMode("choose");
    } else {
      setError("Les données cloud ne correspondent pas au format attendu. Rien n'a été modifié.");
      setMode("signed-out");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let alive = true;
    supabase.auth.getSession().then(({ data: result }) => {
      if (!alive) return;
      setSession(result.session);
      if (result.session) void loadRemote(result.session);
      else { setMode("signed-out"); setLoading(false); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!alive) return;
      setSession(nextSession);
      if (nextSession) {
        setLoading(true);
        window.setTimeout(() => { if (alive) void loadRemote(nextSession); }, 0);
      } else {
        setMode("signed-out");
        setRemote(null);
        setVersion(null);
        setSyncEnabled(false);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [loadRemote]);

  const signIn = async () => {
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: { redirectTo: window.location.origin + window.location.pathname }
    });
    if (authError) {
      setError("Connexion GitHub impossible : " + authError.message);
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    setBusy(true);
    const { error: authError } = await supabase.auth.signOut();
    if (authError) setError(authError.message);
    setBusy(false);
  };

  const saveSnapshot = async (expectedVersion: number, snapshot: CloudWorkspace) => {
    if (!supabase) return false;
    const { data: result, error: saveError } = await supabase.rpc("save_my_workspace", {
      p_data: snapshot,
      p_expected_version: expectedVersion
    });
    if (saveError) {
      setError("Synchronisation impossible : " + saveError.message);
      return false;
    }
    if (!result?.ok) {
      setRemote(result?.data && isWorkspace(result.data) ? {
        data: result.data,
        version: Number(result.version),
        updated_at: new Date().toISOString()
      } : null);
      setVersion(Number(result?.version ?? expectedVersion));
      setMode("conflict");
      setSyncEnabled(false);
      setError("Une autre version a été enregistrée depuis un autre appareil. Aucune donnée n'a été écrasée.");
      return false;
    }
    setVersion(Number(result.version));
    lastSyncedPayload.current = JSON.stringify(snapshot);
    setLastSync(new Date().toISOString());
    setMode("ready");
    setError("");
    setMessage("Synchronisation enregistrée.");
    return true;
  };

  const uploadLocal = async () => {
    if (version === null) return;
    const warning = remote
      ? "Remplacer la copie cloud par les données de cet appareil ? Les autres appareils recevront cette version à leur prochaine synchronisation."
      : "Envoyer une première copie de tes données locales vers ton compte ?";
    if (!window.confirm(warning)) return;
    setBusy(true);
    setError("");
    const ok = await saveSnapshot(version, data);
    if (ok) setSyncEnabled(true);
    setBusy(false);
  };

  const downloadRemote = () => {
    if (!remote) return;
    if (!window.confirm("Une sauvegarde JSON de cet appareil va être téléchargée, puis les données cloud remplaceront les données locales de ce navigateur. Continuer ?")) return;
    onBackup();
    onApply(remote.data);
    lastSyncedPayload.current = JSON.stringify(remote.data);
    setVersion(remote.version);
    setSyncEnabled(true);
    setMode("ready");
    setLastSync(remote.updated_at);
    setMessage("Copie cloud chargée. La synchronisation est activée.");
    setError("");
  };

  const resolveConflictWithLocal = async () => {
    if (version === null) return;
    if (!window.confirm("Remplacer la version cloud par les données de cet appareil ? Cette décision sera propagée aux autres appareils.")) return;
    setBusy(true);
    const ok = await saveSnapshot(version, data);
    if (ok) setSyncEnabled(true);
    setBusy(false);
  };

  const resolveConflictWithCloud = () => {
    if (!remote) return;
    if (!window.confirm("Télécharger une sauvegarde locale puis remplacer cet appareil par la version cloud ?")) return;
    onBackup();
    onApply(remote.data);
    lastSyncedPayload.current = JSON.stringify(remote.data);
    setVersion(remote.version);
    setSyncEnabled(true);
    setMode("ready");
    setLastSync(remote.updated_at);
    setError("");
    setMessage("Conflit résolu : la version cloud est maintenant utilisée.");
  };

  useEffect(() => {
    const client = supabase;
    if (!client || !session || !syncEnabled || version === null || mode !== "ready") return;
    if (payload === lastSyncedPayload.current) return;
    const timer = window.setTimeout(async () => {
      setMessage("Synchronisation…");
      const { data: result, error: saveError } = await client.rpc("save_my_workspace", {
        p_data: data,
        p_expected_version: version
      });
      if (saveError) {
        setError("La synchronisation est en pause : " + saveError.message);
        setSyncEnabled(false);
        return;
      }
      if (!result?.ok) {
        setRemote(result?.data && isWorkspace(result.data) ? {
          data: result.data,
          version: Number(result.version),
          updated_at: new Date().toISOString()
        } : null);
        setVersion(Number(result?.version ?? version));
        setMode("conflict");
        setSyncEnabled(false);
        setError("Conflit détecté : l'autre appareil a enregistré une version différente. Tes données locales sont conservées.");
        return;
      }
      lastSyncedPayload.current = payload;
      setVersion(Number(result.version));
      setLastSync(new Date().toISOString());
      setMessage("Toutes tes modifications sont synchronisées.");
      setError("");
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [data, mode, payload, session, syncEnabled, version]);

  if (!supabase) {
    return <article className="panel settings-card cloud-sync-card">
      <div className="settings-card-heading"><div className="settings-icon"><Cloud size={18}/></div><div><h2>Synchronisation entre appareils</h2><p>Connexion cloud sécurisée avec ton compte GitHub.</p></div></div>
      <p className="settings-note"><CloudOff size={15}/> Configuration Supabase manquante. Les clés publiques du projet seront ajoutées dans les variables d'environnement lors de sa création. Aucune donnée ne quitte cet appareil pour le moment.</p>
    </article>;
  }

  return <article className="panel settings-card cloud-sync-card">
    <div className="settings-card-heading"><div className="settings-icon"><Cloud size={18}/></div><div><h2>Synchronisation entre appareils</h2><p>Retrouve tes notes, jeux, agenda, évaluations et préférences sur tes appareils.</p></div></div>
    {!session ? <div className="cloud-sync-body">
      <p>Connecte-toi avec GitHub pour associer ton espace personnel à ton compte.</p>
      <button className="primary-btn" onClick={signIn} disabled={busy || loading}><Github size={16}/> Se connecter avec GitHub</button>
    </div> : <>
      <div className="cloud-account"><div className="cloud-account-icon"><Github size={17}/></div><div><strong>{session.user.email || session.user.user_metadata?.user_name || "Compte GitHub connecté"}</strong><small>Compte authentifié · données privées</small></div><button className="outline-btn" onClick={signOut} disabled={busy}><LogOut size={14}/> Déconnexion</button></div>
      {loading ? <p className="settings-note"><RefreshCw size={14}/> Vérification de ton espace cloud…</p> : null}
      {!loading && mode === "empty" ? <div className="cloud-choice"><strong>Ton espace cloud est prêt.</strong><p>Aucune sauvegarde n'existe encore sur ton compte. Tu peux envoyer les données de cet appareil pour initialiser ton espace.</p><button className="primary-btn" onClick={uploadLocal} disabled={busy}><Upload size={15}/> Envoyer mes données locales</button></div> : null}
      {!loading && mode === "choose" && remote ? <div className="cloud-choice"><strong>Une sauvegarde cloud existe déjà.</strong><p>Dernière modification : {new Date(remote.updated_at).toLocaleString("fr-FR")}. Choisis explicitement quelle copie conserver. Une sauvegarde JSON sera téléchargée avant de remplacer les données locales.</p><div className="cloud-choice-actions"><button className="primary-btn" onClick={downloadRemote} disabled={busy}><Download size={15}/> Charger la copie cloud</button><button className="outline-btn" onClick={uploadLocal} disabled={busy}><Upload size={15}/> Remplacer le cloud par cet appareil</button></div></div> : null}
      {!loading && mode === "ready" ? <div className="cloud-status"><span className="cloud-status-dot"/><div><strong>Synchronisation activée</strong><small>{lastSync ? "Dernière synchronisation : " + new Date(lastSync).toLocaleString("fr-FR") : "Les modifications sont envoyées automatiquement."}</small></div><ShieldCheck size={19}/></div> : null}
      {!loading && mode === "conflict" ? <div className="cloud-choice"><strong><AlertTriangle size={15}/> Deux versions différentes ont été détectées.</strong><p>Pour éviter toute perte, la synchronisation automatique est suspendue. Choisis la version à conserver. Une sauvegarde locale sera téléchargée avant de charger le cloud.</p><div className="cloud-choice-actions"><button className="primary-btn" onClick={resolveConflictWithCloud} disabled={busy}><Download size={15}/> Utiliser la version cloud</button><button className="outline-btn" onClick={resolveConflictWithLocal} disabled={busy}><Upload size={15}/> Garder cette version</button></div></div> : null}
    </>}
    {message && <p className="cloud-feedback success"><CheckCircle2 size={14}/>{message}</p>}
    {error && <p className="cloud-feedback error"><AlertTriangle size={14}/>{error}</p>}
    <p className="settings-note"><ShieldCheck size={14}/> Chaque compte ne peut accéder qu'à ses propres données grâce aux règles de sécurité de la base. Les fichiers audio importés ne sont pas synchronisés.</p>
  </article>;
}
