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
        <div className="brand-name"><b>kiełkuj.pl</b></div>
        <button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)} aria-label="Zamknij menu"><X size={18}/></button>
      </div>
      <nav className="side-nav">
        <button className={`nav-item ${active === "home" ? "active" : ""}`} onClick={() => go("home")}>Pulpit</button>
        <button className={`nav-item ${active === "admin" ? "active" : ""}`} onClick={() => go("admin")}>Panel administratora</button>
        <button className={`nav-item ${active === "offer" ? "active" : ""}`} onClick={() => go("offer")}>Oferta</button>
        <button className={`nav-item ${active === "mine" ? "active" : ""}`} onClick={() => go("mine")}>Moje kursy</button>
      </nav>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setMobileOpen(true)} aria-label="Otwórz menu"><Menu/></button>
        <div className="crumb"><span>kiełkuj.pl</span><ChevronRight size={14}/><b>{contentTitle}</b></div>
        <div className="top-actions">
          <div className="searchbox"><Search size={16}/><input value={search} onChange={e => {setSearch(e.target.value); if(active !== "offer") setActive("offer"); setSelectedCourse(null); setSelectedLesson(null);}} placeholder="Szukaj kursów..."/></div>
          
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
    <div className="course-card-body"><div className="course-meta"><span>{course.level}</span></div><h3>{course.title}</h3><p>{course.description}</p>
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
  const [price, setPrice] = useState("");
  const [instructor, setInstructor] = useState("");
  const [description, setDescription] = useState("");
  const [activeCourse, setActiveCourse] = useState(courses[0]?.id || null);
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [nodeTitle, setNodeTitle] = useState("");
  const [nodeType, setNodeType] = useState("text");
  const [nodeContent, setNodeContent] = useState("");
  const [newRootTitle, setNewRootTitle] = useState("");
  const [newChildTitle, setNewChildTitle] = useState("");
  const [adminNotice, setAdminNotice] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewNodeId, setPreviewNodeId] = useState(null);
  const selected = courses.find(c => c.id === activeCourse);
  const selectedNode = selected ? findTreeNode(selected.modules, selectedNodeId) : null;
  const previewNode = selected ? findTreeNode(selected.modules, previewNodeId) : null;

  const resetForm = () => { setEditing(null); setTitle(""); setCategory("Dietoterapia"); setLevel("Podstawowy"); setPrice(""); setInstructor(""); setDescription(""); setFormOpen(false); };
  const startEdit = c => { setEditing(c.id); setTitle(c.title); setCategory(c.category || ""); setLevel(c.level || "Podstawowy"); setPrice(c.price || ""); setInstructor(c.instructor || ""); setDescription(c.description || ""); setFormOpen(true); };
  const saveCourse = e => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) setCourses(prev => prev.map(c => c.id === editing ? {...c, title: title.trim(), category, level, price: price || "Do ustalenia", instructor: instructor || "Do uzupełnienia", description} : c));
    else {
      const id = "kurs-" + Date.now();
      const next = {id, title: title.trim(), category, level, price: price || "Do ustalenia", instructor: instructor || "Do uzupełnienia", description: description || "Opis kursu do uzupełnienia.", published: false, modules: []};
      setCourses(prev => [...prev, next]); setActiveCourse(id); setSelectedNodeId(null);
    }
    resetForm();
  };
  const addRoot = e => {
    e.preventDefault(); if (!selected || !newRootTitle.trim()) return;
    const node = {id: "node-" + Date.now(), title: newRootTitle.trim(), type: "section", content: "", children: []};
    setCourses(prev => prev.map(c => c.id === selected.id ? {...c, modules: [...c.modules, node]} : c));
    setNewRootTitle(""); setSelectedNodeId(node.id); setNodeTitle(node.title); setNodeType("section"); setNodeContent("");
  };
  const addChild = () => {
    if (!selected || !selectedNode || !newChildTitle.trim()) return;
    const node = {id: "node-" + Date.now(), title: newChildTitle.trim(), type: "text", content: "", children: []};
    setCourses(prev => prev.map(c => c.id === selected.id ? {...c, modules: updateTreeNode(c.modules, selectedNode.id, parent => ({...parent, children: [...(parent.children || []), node]}))} : c));
    setExpanded(prev => ({...prev, [selectedNode.id]: true})); setNewChildTitle(""); setSelectedNodeId(node.id); setNodeTitle(node.title); setNodeType("text"); setNodeContent("");
  };
  const saveNode = e => {
    e.preventDefault(); if (!selected || !selectedNode) return;
    setCourses(prev => prev.map(c => c.id === selected.id ? {...c, modules: updateTreeNode(c.modules, selectedNode.id, n => ({...n, title: nodeTitle.trim() || n.title, type: nodeType, content: nodeContent}))} : c));
    setAdminNotice("Zapisano zagadnienie."); setTimeout(() => setAdminNotice(""), 2500);
  };
  const chooseNode = node => { setSelectedNodeId(node.id); setNodeTitle(node.title); setNodeType(node.type || "text"); setNodeContent(node.content || ""); };
  const deleteNode = id => {
    if (!selected || !window.confirm("Usunąć ten element wraz ze wszystkimi zagadnieniami poniżej?")) return;
    setCourses(prev => prev.map(c => c.id === selected.id ? {...c, modules: removeTreeNode(c.modules, id)} : c));
    if (selectedNodeId === id) setSelectedNodeId(null);
  };
  const togglePublish = c => setCourses(prev => prev.map(x => x.id === c.id ? {...x, published: !x.published} : x));
  const deleteCourse = c => { if (window.confirm(`Usunąć kurs „${c.title}”?`)) { setCourses(prev => prev.filter(x => x.id !== c.id)); if (activeCourse === c.id) { setActiveCourse(null); setSelectedNodeId(null); } } };

  const renderNode = (node, depth = 0) => {
    const hasChildren = Boolean(node.children?.length);
    const isOpen = expanded[node.id] !== false;
    return <div className="editor-tree-item" key={node.id} style={{"--depth": depth}}>
      <div className={`editor-tree-row ${selectedNodeId === node.id ? "selected" : ""}`}>
        <button className="editor-tree-toggle" type="button" onClick={() => setExpanded(prev => ({...prev, [node.id]: !isOpen}))} aria-label={isOpen ? "Zwiń" : "Rozwiń"}>{hasChildren ? (isOpen ? "−" : "+") : "·"}</button>
        <button className="editor-tree-name" type="button" onClick={() => chooseNode(node)}>{node.title}</button>
        <button className="editor-tree-action" type="button" title="Dodaj zagadnienie poniżej" onClick={() => {chooseNode(node); setExpanded(prev => ({...prev, [node.id]: true})); document.getElementById("new-child-title")?.focus();}}>+ </button>
        <button className="editor-tree-action delete" type="button" title="Usuń" onClick={() => deleteNode(node.id)}>Usuń</button>
      </div>
      {hasChildren && isOpen && <div className="editor-tree-children">{node.children.map(child => renderNode(child, depth + 1))}</div>}
    </div>;
  };

  return <div className="page-wrap admin-page admin-page-new">
    <div className="admin-heading admin-heading-new">
      <div><div className="eyebrow">ZARZĄDZANIE KURSAMI</div><h1 className="page-title">Panel administratora</h1><p className="page-subtitle">Twórz kursy i układaj wiedzę w moduły oraz zagadnienia.</p></div>
      <button className="primary-btn" onClick={() => {resetForm(); setFormOpen(true);}}>+ Nowy kurs</button>
    </div>
    <div className="admin-warning"><span><b>Wersja robocza:</b> zmiany zapisują się w tej przeglądarce. Wspólną bazę i bezpieczne uprawnienia podłączymy później.</span></div>

    {formOpen && <div className="course-form-overlay"><form className="course-form-large" onSubmit={saveCourse}>
      <div className="course-form-title"><div><span className="eyebrow">{editing ? "EDYCJA KURSU" : "NOWY KURS"}</span><h2>{editing ? "Zmień dane kursu" : "Utwórz nowy kurs"}</h2></div><button type="button" className="text-button" onClick={resetForm}>Zamknij</button></div>
      <label className="field">Nazwa kursu<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Np. Zespół jelita drażliwego (IBS)" required autoFocus/></label>
      <div className="form-grid"><label className="field">Kategoria<input value={category} onChange={e => setCategory(e.target.value)} placeholder="Np. Dietoterapia"/></label><label className="field">Poziom<select value={level} onChange={e => setLevel(e.target.value)}><option>Podstawowy</option><option>Średniozaawansowany</option><option>Zaawansowany</option></select></label><label className="field">Cena<input value={price} onChange={e => setPrice(e.target.value)} placeholder="Np. 249 zł"/></label><label className="field">Autor / prowadzący<input value={instructor} onChange={e => setInstructor(e.target.value)} placeholder="Np. Zespół kiełkuj"/></label><label className="field field-full">Krótki opis kursu<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Napisz, czego kursant nauczy się na tym kursie." rows={4}/></label></div>
      <div className="form-actions"><button type="button" className="secondary-btn" onClick={resetForm}>Anuluj</button><button className="primary-btn" type="submit">{editing ? "Zapisz dane kursu" : "Utwórz kurs"}</button></div>
    </form></div>}

    <div className="admin-course-list">
      <div className="admin-course-list-head"><div><h2>Twoje kursy</h2><p>Wybierz kurs, aby edytować jego program.</p></div><span>{courses.length} kursy</span></div>
      {courses.length ? <div className="admin-course-grid">{courses.map(c => <div className={`admin-course-row ${activeCourse === c.id ? "active" : ""}`} key={c.id}>
        <button className="admin-course-pick" type="button" onClick={() => {setActiveCourse(c.id); setSelectedNodeId(null);}}><span className="admin-course-name">{c.title}</span><span className="admin-course-meta">{countTreeNodes(c.modules)} elementów · {c.published ? "Opublikowany" : "Wersja robocza"}</span></button>
        <div className="admin-course-actions"><button type="button" onClick={() => startEdit(c)}>Edytuj dane</button><button type="button" onClick={() => togglePublish(c)}>{c.published ? "Ukryj" : "Opublikuj"}</button><button type="button" className="danger-text" onClick={() => deleteCourse(c)}>Usuń</button></div>
      </div>)}</div> : <div className="empty-panel">Nie ma jeszcze kursów. Utwórz pierwszy kurs.</div>}
    </div>

    {selected && <section className="course-editor-workspace">
      <div className="course-editor-top"><div><span className="eyebrow">EDYTOR PROGRAMU</span><h2>{selected.title}</h2><p>Struktura kursu: moduły → zagadnienia → podzagadnienia.</p></div><div className="course-editor-top-actions"><button className="secondary-btn" type="button" onClick={() => {setPreviewNodeId(selected.modules[0]?.id || null); setPreviewOpen(true);}}>Podgląd kursanta</button><button className="primary-btn" type="button" onClick={() => togglePublish(selected)}>{selected.published ? "Ukryj kurs" : "Opublikuj kurs"}</button></div></div>
      <div className="course-editor-columns">
        <section className="editor-structure">
          <div className="editor-section-heading"><div><h3>Program kursu</h3><p>Główne etapy kursu nazywamy modułami.</p></div><span>{selected.modules.length} modułów</span></div>
          <form className="add-module-form" onSubmit={addRoot}><label className="field">Nazwa nowego modułu<input value={newRootTitle} onChange={e => setNewRootTitle(e.target.value)} placeholder="Np. Charakterystyka kliniczna IBS" required/></label><button className="secondary-btn" type="submit">+ Dodaj moduł</button></form>
          <div className="editor-tree-list">{selected.modules.length ? selected.modules.map(node => renderNode(node)) : <div className="tree-empty">Dodaj pierwszy moduł, np. „Charakterystyka kliniczna IBS”.</div>}</div>
        </section>
        <section className="editor-content-panel">
          {selectedNode ? <form onSubmit={saveNode}>
            <div className="editor-section-heading"><div><h3>Edytuj zagadnienie</h3><p>Dodaj treść lub utwórz kolejne zagadnienie wewnątrz tego elementu.</p></div></div>
            <label className="field">Nazwa zagadnienia<input value={nodeTitle} onChange={e => setNodeTitle(e.target.value)} required/></label>
            <label className="field">Sposób prezentacji<select value={nodeType} onChange={e => setNodeType(e.target.value)}><option value="section">Grupa zagadnień (może zawierać kolejne poziomy)</option><option value="text">Treść tekstowa</option><option value="video">Materiał wideo</option><option value="pdf">Dokument PDF</option><option value="quiz">Quiz / sprawdzian</option></select></label>
            <label className="field">Treść<textarea className="editor-content-textarea" value={nodeContent} onChange={e => setNodeContent(e.target.value)} placeholder="Wpisz opis, definicję, kryterium lub wyjaśnienie. Kolejne akapity oddzielaj pustą linią." rows={12}/></label>
            <div className="editor-content-help">Treść może zawierać opis, kryteria diagnostyczne i wyjaśnienia. W kolejnym etapie dodamy tabele, ilustracje i klikalne odnośniki w tekście, np. do skali Bristolskiej.</div>
            <div className="editor-content-actions"><button className="primary-btn" type="submit">Zapisz zagadnienie</button><button className="secondary-btn" type="button" onClick={() => {setSelectedNodeId(null); setNodeTitle(""); setNodeContent("");}}>Zamknij edytor</button></div>
            <div className="add-subtopic-panel"><h4>Dodaj zagadnienie wewnątrz tego elementu</h4><p>Użyj tego, gdy np. w module „Charakterystyka kliniczna IBS” chcesz dodać „Podtypy IBS”, a pod nimi IBS-C, IBS-D i IBS-M.</p><div className="add-subtopic-controls"><input id="new-child-title" value={newChildTitle} onChange={e => setNewChildTitle(e.target.value)} placeholder="Nazwa nowego zagadnienia"/><button type="button" className="secondary-btn" onClick={addChild}>+ Dodaj zagadnienie</button></div></div>
          </form> : <div className="editor-empty-state"><h3>Wybierz moduł lub zagadnienie</h3><p>Po wybraniu elementu tutaj wpiszesz jego treść i dodasz kolejne poziomy.</p></div>}
        </section>
      </div>
    </section>}
    {previewOpen && selected && <div className="preview-overlay"><div className="preview-window"><div className="preview-window-head"><div><span className="eyebrow">PODGLĄD KURSANTA</span><h2>{selected.title}</h2></div><button className="text-button" onClick={() => setPreviewOpen(false)}>Zamknij podgląd</button></div><div className="preview-window-body"><div className="preview-tree"><h3>Program kursu</h3>{selected.modules.map(node => renderPreviewTree(node, 0, previewNodeId, setPreviewNodeId))}</div><div className="preview-content">{previewNode ? <><span className="eyebrow">WYBRANE ZAGADNIENIE</span><h3>{previewNode.title}</h3>{previewNode.content ? previewNode.content.split(/\r?\n/).map((line,i)=><p key={i}>{line || " "}</p>) : <p>Ten element nie ma jeszcze dodanej treści.</p>}</> : <p>Wybierz element programu po lewej stronie, aby zobaczyć jego treść.</p>}</div></div></div></div>}
    {adminNotice && <div className="notice">{adminNotice}</div>}
    <p className="admin-footnote">Na tym etapie struktura i teksty zapisują się w pamięci tej przeglądarki. Po podłączeniu bazy danych będą współdzielone i dostępne na różnych urządzeniach.</p>
  </div>;
}

function renderPreviewTree(node, depth, selectedId, onSelect) {
  return <div className="preview-node" key={node.id} style={{paddingLeft: depth * 14}}><button className={`preview-node-button ${selectedId === node.id ? "active" : ""}`} onClick={() => onSelect(node.id)}>{node.title}</button>{node.children?.map(child => renderPreviewTree(child, depth + 1, selectedId, onSelect))}</div>;
}

createRoot(document.getElementById("root")).render(<App/>);
