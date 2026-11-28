"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase, supabaseConfigured } from "@/lib/supabase";

type Hero = { id: string; game_id: string; name: string; element: string | null; class: string | null; rarity: number | null };

type Tab = "defesas" | "ataques" | "elenco";

export default function Home() {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [catalogStatus, setCatalogStatus] = useState("Carregando catálogo...");
  const [element, setElement] = useState("");
  const [rarity, setRarity] = useState("");
  const [heroClass, setHeroClass] = useState("");
  const [onlyOwned, setOnlyOwned] = useState(false);
  const [tab, setTab] = useState<Tab>("defesas");
  const [query, setQuery] = useState("");
  const [owned, setOwned] = useState("");
  const [showSubmit, setShowSubmit] = useState(false);
  const [submission, setSubmission] = useState("");
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [authMessage, setAuthMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [dbStatus, setDbStatus] = useState<"checking" | "connected" | "schema_missing" | "not_configured">("checking");

  useEffect(() => {
    const saved = window.localStorage.getItem("e7-celestia-roster");
    if (saved) setOwned(saved);
    if (!supabaseConfigured || !supabase) { setDbStatus("not_configured"); return; }
    const client = supabase;
    client.from("heroes").select("id,game_id,name,element,class,rarity").eq("is_active", true).order("name").then(({data,error}) => {
      if (error) setCatalogStatus("Não foi possível carregar o catálogo.");
      else { setHeroes(data ?? []); setCatalogStatus(data?.length ? "" : "Catálogo aguardando importação de heróis."); }
    });
    client.auth.getSession().then(async ({ data }) => {
      const currentUser = data.session?.user;
      if (currentUser) {
        setUserId(currentUser.id);
        const { data: rows, error } = await client.from("user_roster_entries").select("hero_name").eq("user_id", currentUser.id);
        if (!error && rows) setOwned(rows.map(row => row.hero_name).join("\n"));
      }
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    supabase.from("heroes").select("id", { count: "exact", head: true })
      .then(({ error }) => setDbStatus(error ? "schema_missing" : "connected"));
    return () => authListener.subscription.unsubscribe();
  }, []);

  async function sendMagicLink() {
    if (!supabase || !email.trim()) { setAuthMessage("Informe seu e-mail."); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin } });
      setAuthMessage(error ? error.message : "Confira seu e-mail para entrar.");
    } finally { setBusy(false); }
  }

  async function saveRoster() {
    const names = [...new Set(owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean))];
    window.localStorage.setItem("e7-celestia-roster", names.join("\n"));
    if (!supabase || !userId) { setAuthMessage("Elenco salvo neste dispositivo."); return; }
    setBusy(true);
    try {
      const { error } = names.length ? await supabase.from("user_roster_entries").upsert(names.map(hero_name => ({user_id: userId, hero_name})), {onConflict: "user_id,hero_name"}) : { error: null };
      if (error) { setAuthMessage(error.message); return; }
      const { data, error: readError } = await supabase.from("user_roster_entries").select("hero_name").eq("user_id", userId);
      if (readError) { setAuthMessage(readError.message); return; }
      const removed = (data ?? []).map(row => row.hero_name).filter(name => !names.includes(name));
      if (removed.length) {
        const { error: deleteError } = await supabase.from("user_roster_entries").delete().eq("user_id", userId).in("hero_name", removed);
        if (deleteError) { setAuthMessage(deleteError.message); return; }
      }
      setAuthMessage("Elenco sincronizado.");
    } finally { setBusy(false); }
  }

  const ownedCount = useMemo(() => owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean).length, [owned]);

  const selected = new Set(owned.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean));
  const visibleHeroes = heroes.filter(h => (!element || h.element === element) && (!heroClass || h.class === heroClass) && (!rarity || String(h.rarity) === rarity) && (!onlyOwned || selected.has(h.name)) && h.name.toLowerCase().includes(query.toLowerCase()));
  function changeSelection(names: string[], add: boolean) {
    setOwned(previous => {
      const next = new Set(previous.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean));
      names.forEach(name => add ? next.add(name) : next.delete(name));
      return [...next].join("\n");
    });
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">✧</div><div>E7 CELESTIA<small>GUILD WAR INTELLIGENCE</small></div></div>
        <nav className="nav" aria-label="Navegação principal">
          <button className={tab === "defesas" ? "active" : ""} onClick={() => setTab("defesas")}>Defesas</button>
          <button className={tab === "ataques" ? "active" : ""} onClick={() => setTab("ataques")}>Ataques</button>
          <button className={tab === "elenco" ? "active" : ""} onClick={() => setTab("elenco")}>Meu elenco</button>
        </nav>
        <div className="status">{dbStatus === "connected" ? "● Banco conectado" : dbStatus === "schema_missing" ? "● Banco: falta aplicar SQL" : dbStatus === "not_configured" ? "● Configuração pendente" : "● Conectando..."}</div>
      </header>

      <section className="hero">
        <div className="eyebrow">✦ Estratégia • Dados • Comunidade</div>
        <h1>Domine a <span>Guild War.</span><br/>Jogue com inteligência.</h1>
        <p>Encontre as defesas mais usadas, descubra ataques eficientes e filtre estratégias pelos heróis que você realmente tem. A inteligência coletiva da comunidade, organizada em um só lugar.</p>
      </section>

      <div className="stats">
        <div className="stat"><label>Defesas catalogadas</label><strong>—</strong><span>Aguardando dados verificados</span></div>
        <div className="stat"><label>Estratégias de ataque</label><strong>—</strong><span>Sem estatísticas inventadas</span></div>
        <div className="stat"><label>Última atualização</label><strong>—</strong><span>Coleta automática será configurada</span></div>
      </div>

      <section className="panel" style={{padding:18,marginBottom:24,display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
        <div style={{flex:"1 1 220px"}}><strong style={{fontSize:13}}>Conta Celestia</strong><p style={{color:"var(--muted)",fontSize:12,margin:"5px 0 0"}}>{userId ? "Sessão autenticada — seu elenco pode ser sincronizado." : "Entre por link enviado ao seu e-mail para guardar seu elenco na nuvem."}</p></div>
        {!userId ? <><input className="search" style={{flex:"1 1 220px"}} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" aria-label="Seu e-mail" /><button className="secondary" disabled={busy || !supabaseConfigured} onClick={sendMagicLink}>{busy ? "Enviando..." : "Entrar por e-mail"}</button></> : <button className="secondary" onClick={async () => { await supabase?.auth.signOut(); setUserId(null); setAuthMessage("Você saiu da sua conta."); }}>Sair</button>}
        {authMessage && <p style={{width:"100%",color:"var(--cyan)",fontSize:12,margin:0}}>{authMessage}</p>}
      </section>

      <div className="toolbar">
        <input className="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={tab === "elenco" ? "Buscar herói no seu elenco..." : "Buscar herói ou composição..."} aria-label="Buscar" />
        <button className="primary" onClick={() => setShowSubmit(true)}>＋ Enviar estratégia</button>
      </div>

      {tab === "defesas" && <>
        <div className="section-head"><div><h2>Meta de defesas</h2><p>Composições populares de Guild War, ordenadas por frequência e desempenho.</p></div></div>
        <div className="empty"><div className="empty-icon">⌘</div><h3>O catálogo está sendo preparado</h3><p>As defesas só aparecerão aqui quando houver registros verificáveis. Estamos preparando a estrutura para consolidar dados automáticos e contribuições dos jogadores.</p><button className="secondary" onClick={() => setShowSubmit(true)}>Contribuir com a comunidade</button></div>
      </>}

      {tab === "ataques" && <>
        <div className="section-head"><div><h2>Attack Finder</h2><p>Encontre counters para uma defesa e priorize heróis disponíveis na sua conta.</p></div></div>
        <div className="empty"><div className="empty-icon">⚔</div><h3>Buscador de ataques em preparação</h3><p>Assim que a base tiver batalhas suficientes, vamos ranquear as respostas por taxa de vitória, volume de partidas e compatibilidade com seu elenco.</p><button className="secondary" onClick={() => setTab("elenco")}>Configurar meu elenco</button></div>
      </>}

      {tab === "elenco" && <>
        <div className="section-head"><div><h2>Meu elenco</h2><p>Registre os heróis que possui para personalizar as recomendações de ataque.</p></div><span style={{color:"var(--cyan)",fontSize:12}}>{ownedCount} herói(s) registrados</span></div>
        <div className="panel" style={{padding:22}}>
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:16}}>
            <select aria-label="Elemento" className="search" value={element} onChange={e => setElement(e.target.value)}><option value="">Todos os elementos</option>{[...new Set(heroes.map(h => h.element).filter(Boolean))].map(v => <option key={v} value={v ?? ""}>{v}</option>)}</select>
            <select aria-label="Classe" className="search" value={heroClass} onChange={e => setHeroClass(e.target.value)}><option value="">Todas as classes</option>{[...new Set(heroes.map(h => h.class).filter(Boolean))].map(v => <option key={v} value={v ?? ""}>{v}</option>)}</select>
            <select aria-label="Raridade" className="search" value={rarity} onChange={e => setRarity(e.target.value)}><option value="">Todas as raridades</option>{[5,4,3].map(v => <option key={v} value={v}>{v} estrelas</option>)}</select>
            <label><input type="checkbox" checked={onlyOwned} onChange={e => setOnlyOwned(e.target.checked)} /> Apenas meus heróis</label>
          </div>
          <p role="status">{catalogStatus || visibleHeroes.length + " heróis encontrados"}</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:12}}>
            <button className="secondary" disabled={!visibleHeroes.length} onClick={() => changeSelection(visibleHeroes.map(h => h.name),true)}>Marcar filtrados</button>
            <button className="secondary" disabled={!visibleHeroes.length} onClick={() => changeSelection(visibleHeroes.map(h => h.name),false)}>Desmarcar filtrados</button>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(145px,1fr))",gap:10,marginBottom:20}}>
            {visibleHeroes.map(h => <button key={h.id} aria-pressed={selected.has(h.name)} onClick={() => changeSelection([h.name],!selected.has(h.name))} className={selected.has(h.name)?"primary":"secondary"} style={{minHeight:85,textAlign:"left",padding:12}}><strong>{selected.has(h.name)?"✓ ":""}{h.name}</strong><small style={{display:"block",marginTop:6}}>{[h.element,h.class,h.rarity ? `${h.rarity}★` : null].filter(Boolean).join(" · ")}</small></button>)}
          </div>
          <label htmlFor="roster" style={{display:"block",fontSize:13,marginBottom:10}}>Seus heróis (edição manual alternativa)</label>
          <textarea id="roster" className="search" style={{width:"100%",minHeight:150,resize:"vertical"}} value={owned} onChange={e => setOwned(e.target.value)} placeholder={"Um herói por linha ou separados por vírgula.\nEx.: Arowell\nAdin\nRavi"} />
          <p style={{color:"var(--muted)",fontSize:12,lineHeight:1.6}}>Salve seu elenco neste dispositivo ou entre na sua conta para sincronizar com a nuvem.</p>
          <button className="primary" disabled={busy} onClick={saveRoster}>{busy ? "Salvando..." : userId ? "Salvar e sincronizar elenco" : "Salvar elenco neste dispositivo"}</button>
        </div>
      </>}

      <div className="notice"><strong>Transparência dos dados:</strong> E7 Celestia não exibirá win rates ou rankings sem amostra real. As estatísticas serão acompanhadas por volume de batalhas e data da coleta, para evitar conclusões enganosas.</div>

      <footer className="footer"><span>© 2026 E7 Celestia • Projeto independente de comunidade.</span><span>Epic Seven é propriedade de Smilegate. Este projeto não é afiliado à Smilegate.</span></footer>

      {showSubmit && <div className="modal-backdrop" role="presentation" onMouseDown={e => {if(e.target === e.currentTarget) setShowSubmit(false);}}>
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="submit-title">
          <h2 id="submit-title">Contribuir com estratégia</h2>
          <p>O formulário de envio está em preparação. Por enquanto, descreva sua sugestão; ela servirá para definir os campos e validações da contribuição comunitária.</p>
          <textarea value={submission} onChange={e => setSubmission(e.target.value)} placeholder="Defesa enfrentada, heróis usados no ataque, resultado e observações..." />
          <div className="modal-actions"><button className="secondary" onClick={() => setShowSubmit(false)}>Fechar</button><button className="primary" onClick={() => {setSubmission("");setShowSubmit(false);}}>Entendi</button></div>
        </section>
      </div>}
    </main>
  );
}