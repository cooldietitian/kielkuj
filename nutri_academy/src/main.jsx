import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Apple, Home, Library, GraduationCap, ShieldCheck, Search, Menu, X,
  ChevronRight, ChevronDown, ChevronUp, BookOpen, PlayCircle, FileText,
  ClipboardCheck, Clock3, CheckCircle2, Circle, LockKeyhole, Plus,
  Pencil, Trash2, Eye, EyeOff, ArrowLeft, Sparkles, Users, Layers3,
  Video, FileDown, CircleHelp, LayoutDashboard, Settings2, Check,
  PanelLeftClose, BookMarked, Upload, ListTree
} from "lucide-react";
import "./style.css";

const starterCourses = [
  {
    id: "insulinoopornosc",
    title: "Dietoterapia w insulinooporności",
    category: "Dietoterapia",
    level: "Średniozaawansowany",
    duration: "6 godzin",
    price: "249 zł",
    instructor: "Zespół kiełkuj",
    description: "Praktyczny kurs o mechanizmach insulinooporności, diagnostyce i planowaniu postępowania żywieniowego.",
    published: true,
    modules: [
      { id: "io-m1", title: "Podstawy insulinooporności", lessons: [
        { id: "io-l1", title: "Czym jest insulinooporność?", type: "video", duration: "18 min" },
        { id: "io-l2", title: "Mechanizmy i czynniki ryzyka", type: "text", duration: "12 min" },
        { id: "io-l3", title: "Podsumowanie modułu", type: "quiz", duration: "10 min" }
      ]},
      { id: "io-m2", title: "Diagnostyka i interpretacja badań", lessons: [
        { id: "io-l4", title: "Badania wykorzystywane w diagnostyce", type: "video", duration: "22 min" },
        { id: "io-l5", title: "Ograniczenia interpretacji wyników", type: "pdf", duration: "Materiał PDF" }
      ]},
      { id: "io-m3", title: "Żywienie i praktyka dietetyczna", lessons: [
        { id: "io-l6", title: "Planowanie postępowania żywieniowego", type: "video", duration: "25 min" },
        { id: "io-l7", title: "Studium przypadku", type: "text", duration: "20 min" }
      ]}
    ]
  },
  {
    id: "podstawy-dietetyki",
    title: "Podstawy dietetyki klinicznej",
    category: "Dietetyka kliniczna",
    level: "Podstawowy",
    duration: "4 godziny",
    price: "179 zł",
    instructor: "Zespół kiełkuj",
    description: "Wprowadzenie do pracy z pacjentem, oceny stanu odżywienia i podstaw planowania dietoterapii.",
    published: true,
    modules: [
      { id: "pd-m1", title: "Rola dietetyka klinicznego", lessons: [
        { id: "pd-l1", title: "Zakres kompetencji i współpraca", type: "video", duration: "16 min" },
        { id: "pd-l2", title: "Wywiad żywieniowy", type: "text", duration: "14 min" }
      ]},
      { id: "pd-m2", title: "Ocena stanu odżywienia", lessons: [
        { id: "pd-l3", title: "Podstawowe metody oceny", type: "video", duration: "21 min" },
        { id: "pd-l4", title: "Sprawdź swoją wiedzę", type: "quiz", duration: "8 min" }
      ]}
    ]
  }
];

const typeInfo = {
  video: { label: "Film", Icon: PlayCircle },
  text: { label: "Lekcja tekstowa", Icon: FileText },
  pdf: { label: "PDF", Icon: FileDown },
  quiz: { label: "Quiz", Icon: ClipboardCheck }
};

const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};

// Każdy element drzewa może mieć własną treść i dowolną liczbę dzieci.
function normalizeNode(node) {
  const oldChildren = node.children || node.lessons || [];
  return {
    id: node.id || `node-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,
    title: node.title || "Nowy temat",
    type: node.type || (node.lessons ? "section" : "text"),
    content: node.content || "",
    duration: node.duration || "",
    children: oldChildren.map(normalizeNode)
  };
}
function normalizeCourse(course) {
  return { ...course, modules: (course.modules || []).map(m => normalizeNode({ ...m, type: "section", children: m.children || m.lessons || [] })) };
}
function countTreeNodes(nodes) { return (nodes || []).reduce((n, node) => n + 1 + countTreeNodes(node.children), 0); }
function updateTreeNode(nodes, id, updater) {
  return (nodes || []).map(node => node.id === id ? updater(node) : { ...node, children: updateTreeNode(node.children, id, updater) });
}
function removeTreeNode(nodes, id) {
  return (nodes || []).filter(node => node.id !== id).map(node => ({ ...node, children: removeTreeNode(node.children, id) }));
}
function findTreeNode(nodes, id) {
  for (const node of nodes || []) { if (node.id === id) return node; const found = findTreeNode(node.children, id); if (found) return found; }
  return null;
}

function App() {
  const [active, setActive] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [courses, setCourses] = useState(() => (readStore("kielkuj_courses_v1", starterCourses)).map(normalizeCourse));
  const [progress, setProgress] = useState(() => readStore("kielkuj_progress_v1", {}));
  const [enrolled, setEnrolled] = useState(() => readStore("kielkuj_demo_access_v1", []));
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => localStorage.setItem("kielkuj_courses_v1", JSON.stringify(courses)), [courses]);
  useEffect(() => localStorage.setItem("kielkuj_progress_v1", JSON.stringify(progress)), [progress]);
  useEffect(() => localStorage.setItem("kielkuj_demo_access_v1", JSON.stringify(enrolled)), [enrolled]);

  const published = courses.filter(c => c.published);
  const myCourses = courses.filter(c => enrolled.includes(c.id));
  const nav = [
    { id: "home", label: "Pulpit", Icon: Home },
    { id: "offer", label: "Oferta", Icon: Library },
    { id: "mine", label: "Moje kursy", Icon: GraduationCap }
  ];

  const go = (page) => {
    setActive(page); setSelectedCourse(null); setSelectedLesson(null);
    setMobileOpen(false); setSearch("");
  };
  const openCourse = (course, from = "offer") => {
    setSelectedCourse(course.id); setSelectedLesson(null);
    setActive(from); setMobileOpen(false);
  };
  const currentCourse = courses.find(c => c.id === selectedCourse);
  const totalLessons = c => countTreeNodes(c.modules);
  const doneCount = c => (progress[c.id] || []).length;
  const percent = c => totalLessons(c) ? Math.round(doneCount(c) / totalLessons(c) * 100) : 0;

  const markLesson = (courseId, lessonId) => {
    setProgress(prev => {
      const current = prev[courseId] || [];
      return { ...prev, [courseId]: current.includes(lessonId) ? current.filter(x => x !== lessonId) : [...current, lessonId] };
    });
  };

  const previewAccess = (course) => {
    if (!enrolled.includes(course.id)) setEnrolled(prev => [...prev, course.id]);
    setNotice("Dodano dostęp demonstracyjny. To nie jest zakup ani prawdziwe nadanie uprawnień.");
    setTimeout(() => setNotice(""), 6000);
    openCourse(course, "mine");
  };

  const contentTitle = selectedLesson ? selectedLesson.title : currentCourse ? currentCourse.title :
    nav.find(n => n.id === active)?.label || (active === "admin" ? "Panel administratora" : "Pulpit");

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Apple size={21}/></div>
        <div className="brand-name"><b>kiełkuj</b><span>AKADEMIA DIETETYKI</span></div>
        <button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)} aria-label="Zamknij menu"><X size={18}/></button>
      </div>
      <div className="workspace-label">STREFA EDUKACYJNA</div>
      <nav className="side-nav">
        {nav.map(({id,label,Icon}) => <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => go(id)}><Icon size={18}/>{label}</button>)}
      </nav>
      <div className="sidebar-divider"/>
      <button className={`nav-item admin-link ${active === "admin" ? "active" : ""}`} onClick={() => go("admin")}><Settings2 size={18}/>Panel administratora</button>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Centrum pomocy</b><p>W tej sekcji znajdzie się pomoc dla kursantów.</p></div>
        <div className="profile"><div className="avatar">KA</div><div className="profile-copy"><b>Podgląd administratora</b><span>Tryb demonstracyjny</span></div><ShieldCheck size={17} color="#8b9b95"/></div>
      </div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setMobileOpen(true)} aria-label="Otwórz menu"><Menu/></button>
        <div className="crumb"><span>kiełkuj.pl</span><ChevronRight size={14}/><b>{contentTitle}</b></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={16}/><input value={search} onChange={e => {setSearch(e.target.value); if(active !== "offer") setActive("offer"); setSelectedCourse(null); setSelectedLesson(null);}} placeholder="Szukaj kursów..."/></div>
          <div className="avatar small">KA</div>
        </div>
      </header>

      {notice && <div className="notice"><CheckCircle2 size={16}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
      <div className="content">
        {active === "home" && <Dashboard courses={myCourses} allPublished={published} percent={percent} go={go} openCourse={openCourse}/>}
        {active === "offer" && !currentCourse && <Offer courses={published} search={search} openCourse={openCourse}/>}
        {active === "mine" && !currentCourse && <MyCourses courses={myCourses} percent={percent} openCourse={openCourse} go={go}/>}
        {active === "admin" && <Admin courses={courses} setCourses={setCourses}/>}
        {currentCourse && <CourseRoom key={currentCourse.id} course={currentCourse} progress={progress[currentCourse.id] || []} markLesson={markLesson} selectedLesson={selectedLesson} setSelectedLesson={setSelectedLesson} percent={percent(currentCourse)} back={() => {setSelectedCourse(null);setSelectedLesson(null);}} canAccess={active === "mine" || active === "admin"} onDemoAccess={previewAccess}/> }
      </div>
      <footer className="footer"><span>© 2026 kiełkuj.pl</span><span>Wersja demonstracyjna · Platforma edukacyjna</span></footer>
    </main>
  </div>;
}

function Dashboard({courses, allPublished, percent, go, openCourse}) {
  return <div className="page-wrap">
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow light"><Sparkles size={13}/> TWOJA PRZESTRZEŃ ROZWOJU</div>
        <h1>Wiedza, która<br/><em>pomaga rozkwitać.</em></h1>
        <p>Ucz się dietetyki w uporządkowany sposób — od podstaw po praktyczne zastosowanie wiedzy.</p>
        <button className="light-btn" onClick={() => go("offer")}>Poznaj ofertę kursów <ChevronRight size={16}/></button>
      </div>
      <div className="hero-art"><div className="hero-orbit"><Apple size={75} strokeWidth={1.1}/></div><span className="float-note note-a"><BookOpen size={15}/> Ucz się we własnym tempie</span><span className="float-note note-b"><CheckCircle2 size={15}/> Śledź swoje postępy</span></div>
    </section>
    <div className="section-heading"><div><div className="eyebrow">TWOJA NAUKA</div><h2>Kontynuuj naukę</h2><p>Kursy, do których masz dostęp.</p></div><button className="text-link" onClick={() => go("mine")}>Wszystkie moje kursy <ChevronRight size={14}/></button></div>
    {courses.length ? <div className="course-grid">{courses.slice(0,2).map(c => <CourseCard key={c.id} course={c} progress={percent(c)} onClick={() => openCourse(c,"mine")}/>)}</div> :
      <div className="empty-panel compact"><div className="empty-icon"><GraduationCap size={26}/></div><div><b>Nie masz jeszcze przypisanych kursów</b><p>Gdy uzyskasz dostęp do kursu, pojawi się on tutaj.</p></div><button className="secondary-btn" onClick={() => go("offer")}>Zobacz ofertę</button></div>}
    <div className="section-heading"><div><div className="eyebrow">KATALOG KIEŁKUJ</div><h2>Wybierz kolejny temat</h2><p>Przejrzyj dostępne kursy i ich program.</p></div><span className="muted-count">{allPublished.length} kursy w ofercie</span></div>
    <div className="course-grid">{allPublished.slice(0,2).map(c => <CourseCard key={c.id} course={c} progress={0} onClick={() => openCourse(c,"offer")} showPrice/>)}</div>
  </div>;
}

function CourseCard({course, progress, onClick, showPrice=false}) {
  const lessons = countTreeNodes(course.modules);
  return <button className="course-card" onClick={onClick}>
    <div className="course-cover"><span className="course-category">{course.category}</span><div className="cover-symbol"><BookOpen size={37}/></div><span className="cover-leaf"><Apple size={58}/></span></div>
    <div className="course-card-body"><div className="course-meta"><span>{course.level}</span><span><Clock3 size={13}/>{course.duration}</span></div><h3>{course.title}</h3><p>{course.description}</p>
      <div className="course-card-foot"><span>{course.modules.length} działy · {lessons} elementów</span><b>{showPrice ? course.price : `${progress}% ukończono`}</b></div>
      {!showPrice && <div className="progress-track"><span style={{width:`${progress}%`}}/></div>}
    </div>
  </button>;
}

function Offer({courses, search, openCourse}) {
  const shown = courses.filter(c => (c.title+" "+c.description+" "+c.category).toLowerCase().includes(search.toLowerCase()));
  return <div className="page-wrap">
    <div className="eyebrow">KATALOG KURSU KIEŁKUJ</div><h1 className="page-title">Oferta kursów</h1>
    <p className="page-subtitle">Poznaj programy kursów, sprawdź zakres materiału i wybierz ścieżkę rozwoju dla siebie.</p>
    <div className="offer-intro"><div><b>Ucz się w swoim tempie</b><span>Każdy kurs ma uporządkowany program podzielony na moduły i lekcje.</span></div><div className="offer-stat"><strong>{courses.length}</strong><span>opublikowane kursy</span></div></div>
    {shown.length ? <div className="course-grid offer-grid">{shown.map(c => <CourseCard key={c.id} course={c} progress={0} showPrice onClick={() => openCourse(c,"offer")}/>)}</div> :
      <div className="empty-panel"><Search size={27}/><b>Nie znaleziono kursów</b><p>Spróbuj wpisać inną frazę.</p></div>}
    <p className="demo-footnote"><LockKeyhole size={14}/> Podgląd oferty nie daje dostępu do zawartości lekcji. Zakupy i płatności zostaną podłączone w kolejnym etapie.</p>
  </div>;
}

function MyCourses({courses, percent, openCourse, go}) {
  return <div className="page-wrap">
    <div className="eyebrow">STREFA KURSANTA</div><h1 className="page-title">Moje kursy</h1>
    <p className="page-subtitle">Tutaj znajdziesz kursy kupione lub przypisane Ci przez administratora oraz zapisane postępy nauki.</p>
    {courses.length ? <div className="course-grid my-course-grid">{courses.map(c => <CourseCard key={c.id} course={c} progress={percent(c)} onClick={() => openCourse(c,"mine")}/>)}</div> :
      <div className="empty-panel large"><div className="empty-icon"><GraduationCap size={31}/></div><h2>Twoja nauka zaczyna się tutaj</h2><p>Nie masz jeszcze kursów przypisanych do tego konta. Gdy uzyskasz dostęp, zobaczysz tu cały program i swój postęp.</p><button className="primary-btn" onClick={() => go("offer")}>Przeglądaj ofertę <ChevronRight size={15}/></button></div>}
  </div>;
}

function CourseRoom({course, progress, markLesson, selectedLesson, setSelectedLesson, percent, back, canAccess, onDemoAccess}) {
  const [expanded, setExpanded] = useState(() => new Set(course.modules.map(m => m.id)));
  const selected = selectedLesson || null;
  const lessonDone = selected && progress.includes(selected.id);
  const lessonType = selected ? typeInfo[selected.type] || typeInfo.text : null;
  const TypeIcon = lessonType?.Icon;
  const count = countTreeNodes(course.modules);
  const toggle = id => setExpanded(prev => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  const renderNode = (node, depth=0) => {
    const hasChildren = node.children?.length > 0;
    const isOpen = expanded.has(node.id);
    const isSection = node.type === "section";
    const Info = typeInfo[node.type] || typeInfo.text;
    return <div className={`tree-node depth-${Math.min(depth,5)}`} key={node.id}>
      <div className={`tree-node-row ${selected?.id===node.id?"selected":""}`} style={{paddingLeft: 9 + depth*13}}>
        {hasChildren || isSection ? <button className="tree-expand" onClick={()=>toggle(node.id)} aria-label="Rozwiń"><ChevronRight size={14} className={isOpen?"rotated":""}/></button> : <span className="tree-bullet"/>}
        <button className="tree-node-select" onClick={()=>{ if(canAccess) setSelectedLesson(node); }} disabled={!canAccess && !isSection}>
          {isSection ? <Layers3 size={14}/> : <Info.Icon size={14}/>}<span>{node.title}</span>
        </button>
        {!canAccess && !isSection && <LockKeyhole size={12}/>}
        {canAccess && !isSection && <span className="tree-done">{progress.includes(node.id)?<CheckCircle2 size={13}/>:null}</span>}
      </div>
      {hasChildren && isOpen && <div className="tree-children">{node.children.map(child=>renderNode(child,depth+1))}</div>}
    </div>;
  };
  return <div className="page-wrap course-room">
    <button className="back-link" onClick={back}><ArrowLeft size={15}/> Wróć do {canAccess ? "moich kursów" : "oferty"}</button>
    <div className="course-room-head"><div><div className="eyebrow">{course.category.toUpperCase()} · DRZEWKO WIEDZY</div><h1 className="page-title">{course.title}</h1><p className="page-subtitle">{course.description}</p></div><div className="room-stats"><span><Layers3 size={15}/>{course.modules.length} głównych działów</span><span><BookOpen size={15}/>{count} elementów</span></div></div>
    {canAccess ? <div className="progress-summary"><div><span>Twój postęp</span><b>{progress.length} z {count} elementów · {percent}%</b></div><div className="progress-track"><span style={{width:`${percent}%`}}/></div></div> : <div className="locked-banner"><LockKeyhole size={18}/><div><b>To jest podgląd struktury kursu</b><span>Pełne treści są dostępne wyłącznie po uzyskaniu dostępu do kursu.</span></div></div>}
    <div className="course-layout tree-course-layout">
      <aside className="curriculum"><div className="curriculum-head"><b><ListTree size={17}/> Drzewko kursu</b><span>{count} elementów</span></div>
        {course.modules.length ? course.modules.map(node=>renderNode(node)) : <div className="tree-empty">Program kursu jest przygotowywany.</div>}
      </aside>
      <section className="lesson-view">
        {canAccess && selected ? <><div className="lesson-view-top"><span className="mini-tag">{lessonType.label}</span><span>{selected.duration}</span></div><div className="lesson-content"><h2>{selected.title}</h2>{selected.content ? <div className="lesson-rich-text">{selected.content.split(/\r?\n/).map((line,i)=><p key={i}>{line}</p>)}</div> : <div className="lesson-placeholder"><div className="lesson-placeholder-icon"><TypeIcon size={38}/></div><p>Ten element nie ma jeszcze dodanej treści. Administrator może uzupełnić ją w edytorze drzewka.</p></div>}</div><div className="lesson-actions"><span>{lessonDone ? "Ten element jest oznaczony jako ukończony." : "Po zapoznaniu się z materiałem oznacz element jako ukończony."}</span><button className={lessonDone ? "secondary-btn" : "primary-btn"} onClick={() => markLesson(course.id, selected.id)}>{lessonDone ? <><Check size={15}/> Cofnij ukończenie</> : <><CheckCircle2 size={15}/> Oznacz jako ukończony</>}</button></div></> : <div className="lesson-empty"><div className="empty-icon"><BookOpen size={28}/></div><h3>{canAccess ? "Wybierz temat z drzewka" : "Poznaj strukturę kursu"}</h3><p>{canAccess ? "Rozwijaj działy po lewej stronie i klikaj zagadnienia, aby czytać ich treść." : "Możesz zobaczyć strukturę kursu, ale materiały są zamknięte do czasu uzyskania dostępu."}</p></div>}
      </section>
    </div>
    {!canAccess && <div className="purchase-strip"><div><b>Chcesz rozpocząć naukę?</b><span>Zakupy, konta i płatności zostaną podłączone w kolejnym etapie.</span></div><button className="primary-btn" onClick={() => window.alert("Logowanie, rejestracja i płatności zostaną podłączone w kolejnym etapie. Ten przycisk nie dokonuje zakupu ani nie przyznaje dostępu.")}>Kup kurs</button></div>}
  </div>;
}

function Admin({courses, setCourses}) {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Dietoterapia");
  const [level, setLevel] = useState("Podstawowy");
  const [duration, setDuration] = useState("2 godziny");
  const [price, setPrice] = useState("");
  const [instructor, setInstructor] = useState("");
  const [description, setDescription] = useState("");
  const [activeCourse, setActiveCourse] = useState(courses[0]?.id || null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [nodeTitle, setNodeTitle] = useState("");
  const [nodeType, setNodeType] = useState("text");
  const [nodeContent, setNodeContent] = useState("");
  const [nodeDuration, setNodeDuration] = useState("");
  const [newRootTitle, setNewRootTitle] = useState("");
  const [newChildTitle, setNewChildTitle] = useState("");
  const [adminNotice, setAdminNotice] = useState("");
  const selected = courses.find(c => c.id === activeCourse);
  const selectedNode = selected ? findTreeNode(selected.modules, selectedNodeId) : null;
  const resetForm = () => {setEditing(null);setTitle("");setCategory("Dietoterapia");setLevel("Podstawowy");setDuration("2 godziny");setPrice("");setInstructor("");setDescription("");setFormOpen(false);};
  const startEdit = c => {setEditing(c.id);setTitle(c.title);setCategory(c.category);setLevel(c.level);setDuration(c.duration);setPrice(c.price);setInstructor(c.instructor);setDescription(c.description);setFormOpen(true);};
  const saveCourse = e => { e.preventDefault(); if (!title.trim()) return;
    if (editing) setCourses(prev => prev.map(c => c.id === editing ? {...c,title,category,level,duration,price:price || "Do ustalenia",instructor:instructor || "Do uzupełnienia",description} : c));
    else { const id = "kurs-" + Date.now(); const next = {id,title,category,level,duration,price:price || "Do ustalenia",instructor:instructor || "Do uzupełnienia",description:description || "Opis kursu do uzupełnienia.",published:false,modules:[]}; setCourses(prev => [...prev,next]);setActiveCourse(id);setSelectedNodeId(null); }
    resetForm();
  };
  const addRoot = e => { e.preventDefault(); if(!selected || !newRootTitle.trim())return; const node={id:"node-"+Date.now(),title:newRootTitle.trim(),type:"section",content:"",duration:"",children:[]}; setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:[...c.modules,node]}:c));setNewRootTitle("");setSelectedNodeId(node.id); };
  const addChild = () => { if(!selected || !selectedNode || !newChildTitle.trim())return; const node={id:"node-"+Date.now(),title:newChildTitle.trim(),type:"text",content:"",duration:"",children:[]}; setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:updateTreeNode(c.modules,selectedNode.id,parent=>({...parent,children:[...(parent.children||[]),node]}))}:c));setNewChildTitle("");setSelectedNodeId(node.id); };
  const saveNode = e => { e.preventDefault(); if(!selected || !selectedNode)return; setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:updateTreeNode(c.modules,selectedNode.id,n=>({...n,title:nodeTitle.trim()||n.title,type:nodeType,content:nodeContent,duration:nodeDuration}))}:c));setAdminNotice("Zapisano element drzewka.");setTimeout(()=>setAdminNotice(""),2500); };
  const chooseNode = node => {setSelectedNodeId(node.id);setNodeTitle(node.title);setNodeType(node.type||"text");setNodeContent(node.content||"");setNodeDuration(node.duration||"");};
  const deleteNode = id => { if(!selected)return; if(window.confirm("Usunąć ten element wraz ze wszystkimi podtematami?")){setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:removeTreeNode(c.modules,id)}:c));if(selectedNodeId===id)setSelectedNodeId(null); } };
  const togglePublish = c => setCourses(prev=>prev.map(x=>x.id===c.id?{...x,published:!x.published}:x));
  const deleteCourse = c => {if(window.confirm(`Usunąć kurs „${c.title}”?`)){setCourses(prev=>prev.filter(x=>x.id!==c.id));if(activeCourse===c.id){setActiveCourse(null);setSelectedNodeId(null);}}};
  const renderAdminNode = (node, depth=0) => <div className="admin-tree-node" key={node.id} style={{marginLeft:depth*15}}>
    <button className={`admin-tree-select ${selectedNodeId===node.id?"active":""}`} onClick={()=>chooseNode(node)}>
      {node.type==="section"?<Layers3 size={14}/>:<FileText size={14}/>}<span>{node.title}</span><small>{node.children?.length?`${node.children.length} podtematów`:typeInfo[node.type]?.label||"Dział"}</small>
    </button>
    <div className="admin-tree-actions"><button title="Dodaj podtemat" onClick={()=>{chooseNode(node);setTimeout(()=>document.getElementById("new-child-title")?.focus(),0);}}><Plus size={13}/></button><button title="Usuń wraz z podtematami" onClick={()=>deleteNode(node.id)}><Trash2 size={13}/></button></div>
    {node.children?.map(child=>renderAdminNode(child,depth+1))}
  </div>;
  return <div className="page-wrap admin-page">
    <div className="admin-heading"><div><div className="eyebrow">STREFA ZARZĄDZANIA</div><h1 className="page-title">Panel administratora</h1><p className="page-subtitle">Buduj kursy jako rozbudowane, wielopoziomowe drzewka wiedzy — bez edytowania kodu.</p></div><button className="primary-btn" onClick={() => {resetForm();setFormOpen(true);}}><Plus size={16}/> Dodaj kurs</button></div>
    <div className="admin-warning"><ShieldCheck size={17}/><span><b>Tryb demonstracyjny.</b> Zmiany zapisują się w pamięci tej przeglądarki. Przed uruchomieniem publicznym podłączymy bazę danych i prawdziwe uprawnienia administratora.</span></div>
    <div className="admin-stats"><div><span>Kursy łącznie</span><b>{courses.length}</b></div><div><span>Opublikowane</span><b>{courses.filter(c=>c.published).length}</b></div><div><span>Wersje robocze</span><b>{courses.filter(c=>!c.published).length}</b></div></div>
    {formOpen && <form className="admin-form panel" onSubmit={saveCourse}><div className="panel-title"><div><span className="eyebrow">{editing?"EDYCJA":"NOWY KURS"}</span><h2>{editing?"Edytuj dane kursu":"Utwórz kurs"}</h2></div><button type="button" className="icon-btn" onClick={resetForm}><X size={18}/></button></div>
      <div className="form-grid"><label className="field wide">Nazwa kursu<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="np. Diagnostyka i dietoterapia IBS" required/></label><label className="field">Kategoria<input value={category} onChange={e=>setCategory(e.target.value)}/></label><label className="field">Poziom<select value={level} onChange={e=>setLevel(e.target.value)}><option>Podstawowy</option><option>Średniozaawansowany</option><option>Zaawansowany</option></select></label><label className="field">Czas trwania<input value={duration} onChange={e=>setDuration(e.target.value)}/></label><label className="field">Cena<input value={price} onChange={e=>setPrice(e.target.value)} placeholder="np. 249 zł"/></label><label className="field">Prowadzący<input value={instructor} onChange={e=>setInstructor(e.target.value)}/></label><label className="field wide">Opis<textarea value={description} onChange={e=>setDescription(e.target.value)}/></label></div>
      <div className="form-actions"><button type="button" className="secondary-btn" onClick={resetForm}>Anuluj</button><button className="primary-btn" type="submit"><Check size={15}/>{editing?"Zapisz zmiany":"Utwórz kurs"}</button></div>
    </form>}
    <div className="admin-workspace"><section className="panel course-manager"><div className="panel-title"><div><span className="eyebrow">KATALOG</span><h2>Twoje kursy</h2></div><span className="muted-count">{courses.length} pozycji</span></div>
      {courses.map(c=><div className={`manage-course ${activeCourse===c.id?"chosen":""}`} key={c.id}><button className="manage-course-main" onClick={()=>{setActiveCourse(c.id);setSelectedNodeId(null);}}><span className="manage-course-icon"><BookOpen size={17}/></span><span><b>{c.title}</b><small>{countTreeNodes(c.modules)} elementów · {c.published?"Opublikowany":"Wersja robocza"}</small></span><ChevronRight size={16}/></button><div className="manage-actions"><button title="Edytuj" onClick={()=>startEdit(c)}><Pencil size={14}/></button><button title={c.published?"Ukryj w ofercie":"Opublikuj"} onClick={()=>togglePublish(c)}>{c.published?<EyeOff size={14}/>:<Eye size={14}/>}</button><button title="Usuń" onClick={()=>deleteCourse(c)}><Trash2 size={14}/></button></div></div>)}
    </section>
    <section className="panel builder-panel"><div className="panel-title"><div><span className="eyebrow">EDYTOR DRZEWKA WIEDZY</span><h2>{selected?selected.title:"Wybierz kurs"}</h2><p className="admin-editor-intro">Dodawaj działy, poddziały i kolejne poziomy bez limitu.</p></div></div>
      {selected ? <>
        <form className="inline-add" onSubmit={addRoot}><label className="field">Nowy główny dział / moduł<input value={newRootTitle} onChange={e=>setNewRootTitle(e.target.value)} placeholder="np. Kryteria rozpoznania IBS" required/></label><button className="secondary-btn" type="submit"><Plus size={15}/> Dodaj dział</button></form>
        <div className="admin-tree-layout"><div className="admin-tree-list"><div className="admin-tree-list-head"><b><ListTree size={15}/> Struktura kursu</b><span>{countTreeNodes(selected.modules)} elementów</span></div>
          {selected.modules.length?selected.modules.map(node=>renderAdminNode(node)): <div className="tree-empty">Dodaj pierwszy główny dział, aby rozpocząć budowę drzewka.</div>}
        </div>
        <div className="node-editor">
          {selectedNode ? <form onSubmit={saveNode}><div className="node-editor-heading"><div><span className="eyebrow">EDYCJA ELEMENTU</span><h3>{selectedNode.title}</h3></div><button type="button" className="icon-btn" onClick={()=>setSelectedNodeId(null)}><X size={16}/></button></div>
            <label className="field">Nazwa zagadnienia<input value={nodeTitle} onChange={e=>setNodeTitle(e.target.value)} required/></label>
            <div className="form-grid node-fields"><label className="field">Rodzaj treści<select value={nodeType} onChange={e=>setNodeType(e.target.value)}><option value="section">Dział / poddział</option><option value="text">Tekst / kryterium</option><option value="video">Film</option><option value="pdf">PDF</option><option value="quiz">Quiz</option></select></label><label className="field">Czas / oznaczenie<input value={nodeDuration} onChange={e=>setNodeDuration(e.target.value)} placeholder="np. 8 min"/></label></div>
            <label className="field node-content-field">Treść / opis / kryteria<textarea value={nodeContent} onChange={e=>setNodeContent(e.target.value)} placeholder={'Wpisz treść zagadnienia...\nMożesz używać kilku akapitów.\nMateriały, tabele i załączniki dodamy w kolejnym etapie.'} rows={9}/></label>
            <button className="primary-btn" type="submit"><Check size={15}/> Zapisz element</button>
            <div className="add-child-box"><b><Plus size={14}/> Dodaj kolejny poziom pod tym elementem</b><div className="add-child-controls"><input id="new-child-title" value={newChildTitle} onChange={e=>setNewChildTitle(e.target.value)} placeholder="np. IBS-C — kryteria podtypu"/><button className="secondary-btn" type="button" onClick={addChild}><Plus size={14}/> Dodaj podtemat</button></div></div>
            <p className="node-hint">Każdy podtemat może mieć własne podtematy, treść i kolejne poziomy. Możesz budować bardzo rozbudowane gałęzie.</p>
          </form> : <div className="node-editor-empty"><div className="empty-icon"><ListTree size={25}/></div><b>Wybierz element drzewka</b><span>Po prawej stronie pojawi się edytor treści. Zaznacz element, aby zmienić jego nazwę, dodać opis lub kolejne podtematy.</span></div>}
        </div></div>
        <div className="publish-row"><div><b>Widoczność w ofercie</b><span>{selected.published?"Kurs jest widoczny dla odwiedzających.":"Kurs jest wersją roboczą i nie pojawia się w ofercie."}</span></div><button className={selected.published?"secondary-btn":"primary-btn"} onClick={()=>togglePublish(selected)}>{selected.published?<><EyeOff size={15}/> Ukryj kurs</>:<><Eye size={15}/> Opublikuj kurs</>}</button></div>
      </> : <div className="tree-empty spacious">Wybierz kurs z listy po lewej stronie, aby zbudować jego drzewko wiedzy.</div>}
    </section></div>
    {adminNotice&&<div className="notice"><CheckCircle2 size={15}/>{adminNotice}</div>}
    <p className="admin-footnote"><Upload size={14}/> W tej wersji zapisujemy tekst i strukturę w przeglądarce. Dodawanie bezpiecznych plików, filmów, quizów i współdzielenie kursów między urządzeniami podłączymy po uruchomieniu bazy danych.</p>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
