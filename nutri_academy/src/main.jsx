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

function App() {
  const [active, setActive] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [courses, setCourses] = useState(() => readStore("kielkuj_courses_v1", starterCourses));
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
  const totalLessons = c => c.modules.reduce((n, m) => n + m.lessons.length, 0);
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
        {currentCourse && <CourseRoom course={currentCourse} progress={progress[currentCourse.id] || []} markLesson={markLesson} selectedLesson={selectedLesson} setSelectedLesson={setSelectedLesson} percent={percent(currentCourse)} back={() => {setSelectedCourse(null);setSelectedLesson(null);}} canAccess={active === "mine" || active === "admin"} onDemoAccess={previewAccess}/> }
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
  const lessons = course.modules.reduce((n,m)=>n+m.lessons.length,0);
  return <button className="course-card" onClick={onClick}>
    <div className="course-cover"><span className="course-category">{course.category}</span><div className="cover-symbol"><BookOpen size={37}/></div><span className="cover-leaf"><Apple size={58}/></span></div>
    <div className="course-card-body"><div className="course-meta"><span>{course.level}</span><span><Clock3 size={13}/>{course.duration}</span></div><h3>{course.title}</h3><p>{course.description}</p>
      <div className="course-card-foot"><span>{course.modules.length} moduły · {lessons} lekcji</span><b>{showPrice ? course.price : `${progress}% ukończono`}</b></div>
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
  const [expanded, setExpanded] = useState(() => course.modules.map(m => m.id));
  const allLessons = course.modules.flatMap(m => m.lessons);
  const selected = selectedLesson || null;
  const lessonDone = selected && progress.includes(selected.id);
  const lessonType = selected ? typeInfo[selected.type] || typeInfo.text : null;
  const TypeIcon = lessonType?.Icon;
  const count = allLessons.length;

  return <div className="page-wrap course-room">
    <button className="back-link" onClick={back}><ArrowLeft size={15}/> Wróć do {canAccess ? "moich kursów" : "oferty"}</button>
    <div className="course-room-head"><div><div className="eyebrow">{course.category.toUpperCase()} · PROGRAM KURSU</div><h1 className="page-title">{course.title}</h1><p className="page-subtitle">{course.description}</p></div><div className="room-stats"><span><Layers3 size={15}/>{course.modules.length} moduły</span><span><BookOpen size={15}/>{count} lekcji</span></div></div>
    {canAccess ? <div className="progress-summary"><div><span>Twój postęp</span><b>{progress.length} z {count} lekcji · {percent}%</b></div><div className="progress-track"><span style={{width:`${percent}%`}}/></div></div> :
      <div className="locked-banner"><LockKeyhole size={18}/><div><b>To jest podgląd programu kursu</b><span>Treści lekcji są dostępne wyłącznie po uzyskaniu dostępu do kursu.</span></div></div>}
    <div className="course-layout">
      <aside className="curriculum">
        <div className="curriculum-head"><b><ListTree size={17}/> Program kursu</b><span>{count} lekcji</span></div>
        {course.modules.map((module,index) => {
          const done = module.lessons.filter(l => progress.includes(l.id)).length;
          const isOpen = expanded.includes(module.id);
          return <section className="module" key={module.id}>
            <button className="module-toggle" onClick={() => setExpanded(prev => isOpen ? prev.filter(x=>x!==module.id) : [...prev,module.id])}>
              <span className="module-number">{String(index+1).padStart(2,"0")}</span><span className="module-title">{module.title}<small>{done}/{module.lessons.length} ukończonych</small></span>{isOpen ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
            </button>
            {isOpen && <div className="lesson-list">{module.lessons.map(lesson => {
              const Info = typeInfo[lesson.type] || typeInfo.text;
              const DoneIcon = progress.includes(lesson.id) ? CheckCircle2 : Circle;
              return <button key={lesson.id} className={`lesson-row ${selected?.id===lesson.id ? "selected" : ""}`} onClick={() => canAccess ? setSelectedLesson(lesson) : null} disabled={!canAccess}>
                <Info.Icon size={16}/><span>{lesson.title}<small>{Info.label} · {lesson.duration}</small></span>{canAccess ? <DoneIcon size={16} className={progress.includes(lesson.id)?"done-icon":""}/> : <LockKeyhole size={14}/>}
              </button>;
            })}</div>}
          </section>;
        })}
      </aside>
      <section className="lesson-view">
        {canAccess && selected ? <><div className="lesson-view-top"><span className="mini-tag">{lessonType.label}</span><span>{selected.duration}</span></div><div className="lesson-placeholder"><div className="lesson-placeholder-icon"><TypeIcon size={38}/></div><h2>{selected.title}</h2><p>W tym miejscu pojawi się treść lekcji, film, materiał PDF lub quiz dodany przez administratora.</p><span className="placeholder-note">Przykładowy widok lekcji — materiały nie są jeszcze podłączone.</span></div><div className="lesson-actions"><span>{lessonDone ? "Ta lekcja jest oznaczona jako ukończona." : "Po zapoznaniu się z materiałem oznacz lekcję jako ukończoną."}</span><button className={lessonDone ? "secondary-btn" : "primary-btn"} onClick={() => markLesson(course.id, selected.id)}>{lessonDone ? <><Check size={15}/> Cofnij ukończenie</> : <><CheckCircle2 size={15}/> Oznacz jako ukończoną</>}</button></div></> :
          <div className="lesson-empty"><div className="empty-icon"><BookOpen size={28}/></div><h3>{canAccess ? "Wybierz lekcję z programu" : "Poznaj program kursu"}</h3><p>{canAccess ? "Wybierz moduł i lekcję z listy po lewej stronie, aby rozpocząć naukę." : "Możesz zobaczyć strukturę kursu, ale materiały lekcji są zamknięte do czasu uzyskania dostępu."}</p></div>}
      </section>
    </div>
    {!canAccess && <div className="purchase-strip"><div><b>Chcesz rozpocząć naukę?</b><span>Aby kupić kurs, użytkownik będzie musiał się zarejestrować lub zalogować. System kont i płatności nie jest jeszcze podłączony.</span></div><button className="primary-btn" onClick={() => window.alert("Logowanie, rejestracja i płatności zostaną podłączone w kolejnym etapie. Ten przycisk nie dokonuje zakupu ani nie przyznaje dostępu.")}>Kup kurs</button></div>}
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
  const [moduleTitle, setModuleTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState("video");
  const [lessonDuration, setLessonDuration] = useState("15 min");
  const [activeCourse, setActiveCourse] = useState(courses[0]?.id || null);
  const [adminNotice, setAdminNotice] = useState("");

  const selected = courses.find(c => c.id === activeCourse);
  const resetForm = () => {setEditing(null);setTitle("");setCategory("Dietoterapia");setLevel("Podstawowy");setDuration("2 godziny");setPrice("");setInstructor("");setDescription("");setFormOpen(false);};
  const startEdit = c => {setEditing(c.id);setTitle(c.title);setCategory(c.category);setLevel(c.level);setDuration(c.duration);setPrice(c.price);setInstructor(c.instructor);setDescription(c.description);setFormOpen(true);};
  const saveCourse = e => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editing) setCourses(prev => prev.map(c => c.id === editing ? {...c,title,category,level,duration,price:price || "Do ustalenia",instructor:instructor || "Do uzupełnienia",description} : c));
    else {
      const id = "kurs-" + Date.now();
      const next = {id,title,category,level,duration,price:price || "Do ustalenia",instructor:instructor || "Do uzupełnienia",description:description || "Opis kursu do uzupełnienia.",published:false,modules:[]};
      setCourses(prev => [...prev,next]);setActiveCourse(id);
    }
    resetForm();
  };
  const addModule = e => {e.preventDefault();if(!selected || !moduleTitle.trim())return;const m={id:"mod-"+Date.now(),title:moduleTitle,lessons:[]};setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:[...c.modules,m]}:c));setModuleTitle("");};
  const addLesson = e => {e.preventDefault();if(!selected || !lessonTitle.trim())return;const mId=document.getElementById("module-target")?.value;if(!mId)return;const l={id:"lek-"+Date.now(),title:lessonTitle,type:lessonType,duration:lessonDuration};setCourses(prev=>prev.map(c=>c.id===selected.id?{...c,modules:c.modules.map(m=>m.id===mId?{...m,lessons:[...m.lessons,l]}:m)}:c));setLessonTitle("");};
  const togglePublish = c => setCourses(prev=>prev.map(x=>x.id===c.id?{...x,published:!x.published}:x));
  const deleteCourse = c => {if(window.confirm(`Usunąć kurs „${c.title}”?`)){setCourses(prev=>prev.filter(x=>x.id!==c.id));if(activeCourse===c.id)setActiveCourse(null);}};
  const deleteModule = moduleId => setCourses(prev=>prev.map(c=>c.id===selected?.id?{...c,modules:c.modules.filter(m=>m.id!==moduleId)}:c));
  const deleteLesson = (moduleId,lessonId) => setCourses(prev=>prev.map(c=>c.id===selected?.id?{...c,modules:c.modules.map(m=>m.id===moduleId?{...m,lessons:m.lessons.filter(l=>l.id!==lessonId)}:m)}:c));

  return <div className="page-wrap admin-page">
    <div className="admin-heading"><div><div className="eyebrow">STREFA ZARZĄDZANIA</div><h1 className="page-title">Panel administratora</h1><p className="page-subtitle">Twórz kursy i układaj ich program bez edytowania kodu.</p></div><button className="primary-btn" onClick={() => {resetForm();setFormOpen(true);}}><Plus size={16}/> Dodaj kurs</button></div>
    <div className="admin-warning"><ShieldCheck size={17}/><span><b>Tryb demonstracyjny.</b> Ten panel jest na razie widoczny w prototypie. Przed uruchomieniem publicznym zabezpieczymy go prawdziwym logowaniem administratora i uprawnieniami w bazie danych.</span></div>
    <div className="admin-stats"><div><span>Kursy łącznie</span><b>{courses.length}</b></div><div><span>Opublikowane</span><b>{courses.filter(c=>c.published).length}</b></div><div><span>Wersje robocze</span><b>{courses.filter(c=>!c.published).length}</b></div></div>
    {formOpen && <form className="admin-form panel" onSubmit={saveCourse}>
      <div className="panel-title"><div><span className="eyebrow">{editing ? "EDYCJA" : "NOWY KURS"}</span><h2>{editing ? "Edytuj dane kursu" : "Utwórz kurs"}</h2></div><button type="button" className="icon-btn" onClick={resetForm}><X size={18}/></button></div>
      <div className="form-grid"><label className="field wide">Nazwa kursu<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="np. Dietoterapia w Hashimoto" required/></label>
        <label className="field">Kategoria<input value={category} onChange={e=>setCategory(e.target.value)} placeholder="np. Dietoterapia"/></label>
        <label className="field">Poziom<select value={level} onChange={e=>setLevel(e.target.value)}><option>Podstawowy</option><option>Średniozaawansowany</option><option>Zaawansowany</option></select></label>
        <label className="field">Czas trwania<input value={duration} onChange={e=>setDuration(e.target.value)}/></label>
        <label className="field">Cena (np. 199 zł)<input value={price} onChange={e=>setPrice(e.target.value)} placeholder="Do ustalenia"/></label>
        <label className="field">Prowadzący<input value={instructor} onChange={e=>setInstructor(e.target.value)} placeholder="Imię i nazwisko / zespół"/></label>
        <label className="field wide">Krótki opis<textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Co uczestnik wyniesie z kursu?"/></label>
      </div>
      <div className="form-actions"><button type="button" className="secondary-btn" onClick={resetForm}>Anuluj</button><button className="primary-btn" type="submit"><Check size={15}/>{editing ? "Zapisz zmiany" : "Utwórz kurs"}</button></div>
    </form>}
    <div className="admin-workspace">
      <section className="panel course-manager"><div className="panel-title"><div><span className="eyebrow">KATALOG</span><h2>Twoje kursy</h2></div><span className="muted-count">{courses.length} pozycji</span></div>
        {courses.map(c=><div className={`manage-course ${activeCourse===c.id?"chosen":""}`} key={c.id}><button className="manage-course-main" onClick={()=>setActiveCourse(c.id)}><span className="manage-course-icon"><BookOpen size={17}/></span><span><b>{c.title}</b><small>{c.modules.length} moduły · {c.published?"Opublikowany":"Wersja robocza"}</small></span><ChevronRight size={16}/></button><div className="manage-actions"><button title="Edytuj" onClick={()=>startEdit(c)}><Pencil size={14}/></button><button title={c.published?"Ukryj w ofercie":"Opublikuj"} onClick={()=>togglePublish(c)}>{c.published?<EyeOff size={14}/>:<Eye size={14}/>}</button><button title="Usuń" onClick={()=>deleteCourse(c)}><Trash2 size={14}/></button></div></div>)}
      </section>
      <section className="panel builder-panel"><div className="panel-title"><div><span className="eyebrow">STRUKTURA KURSU</span><h2>{selected ? selected.title : "Wybierz kurs"}</h2></div></div>
        {selected ? <>
          <form className="inline-add" onSubmit={addModule}><label className="field">Dodaj moduł<input value={moduleTitle} onChange={e=>setModuleTitle(e.target.value)} placeholder="np. Wprowadzenie" required/></label><button className="secondary-btn" type="submit"><Plus size={15}/> Moduł</button></form>
          <form className="inline-add lesson-add" onSubmit={addLesson}><label className="field">Dodaj lekcję<input value={lessonTitle} onChange={e=>setLessonTitle(e.target.value)} placeholder="Tytuł lekcji" required/></label><label className="field type-field">Typ<select value={lessonType} onChange={e=>setLessonType(e.target.value)}><option value="video">Film</option><option value="text">Tekst</option><option value="pdf">PDF</option><option value="quiz">Quiz</option></select></label><label className="field duration-field">Czas<input value={lessonDuration} onChange={e=>setLessonDuration(e.target.value)}/></label><label className="field module-target">Moduł<select id="module-target" key={selected.modules.map(m=>m.id).join("-")} defaultValue={selected.modules[0]?.id || ""}>{selected.modules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><button className="secondary-btn" type="submit" disabled={!selected.modules.length}><Plus size={15}/> Lekcja</button></form>
          <div className="builder-tree">{selected.modules.length ? selected.modules.map((m,i)=><div className="builder-module" key={m.id}><div className="builder-module-title"><span className="module-number">{String(i+1).padStart(2,"0")}</span><b>{m.title}</b><button title="Usuń moduł" onClick={()=>deleteModule(m.id)}><Trash2 size={14}/></button></div>{m.lessons.map(l=>{const Info=typeInfo[l.type]||typeInfo.text;return <div className="builder-lesson" key={l.id}><Info.Icon size={15}/><span>{l.title}<small>{Info.label} · {l.duration}</small></span><button title="Usuń lekcję" onClick={()=>deleteLesson(m.id,l.id)}><Trash2 size={13}/></button></div>})}{!m.lessons.length&&<p className="tree-empty">Ten moduł nie ma jeszcze lekcji.</p>}</div>) : <div className="tree-empty spacious">Dodaj pierwszy moduł, a następnie przypisz do niego lekcje.</div>}</div>
          <div className="publish-row"><div><b>Widoczność w ofercie</b><span>{selected.published?"Kurs jest widoczny dla odwiedzających.":"Kurs jest wersją roboczą i nie pojawia się w ofercie."}</span></div><button className={selected.published?"secondary-btn":"primary-btn"} onClick={()=>togglePublish(selected)}>{selected.published?<><EyeOff size={15}/> Ukryj kurs</>:<><Eye size={15}/> Opublikuj kurs</>}</button></div>
        </> : <div className="tree-empty spacious">Wybierz kurs z listy po lewej stronie, aby zarządzać jego modułami i lekcjami.</div>}
      </section>
    </div>
    <p className="admin-footnote"><Upload size={14}/> Dodawanie prawdziwych plików PDF, filmów i quizów oraz przypisywanie kursów użytkownikom podłączymy w następnym etapie.</p>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
