import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, Apple, BookOpen, Brain, ChevronDown, ChevronRight, CircleHelp,
  ClipboardList, GraduationCap, Home, Library, LockKeyhole, Menu, Search,
  Settings, ShieldCheck, ShoppingBag, Sparkles, Stethoscope, Users, X,
  ArrowLeft, Bookmark, Clock3, FileText, HeartPulse, PanelLeftClose
} from "lucide-react";
import "./style.css";

const knowledge = [
  {
    id: "symptoms", title: "Objawy", icon: Activity, intro: "Poznaj objawy, ich charakterystykę i możliwe powiązania.",
    groups: [
      { title: "Układ pokarmowy", items: [
        { id:"abdominal-pain", name:"Ból brzucha", level:"Podstawowy", time:"8 min", description:"Ból brzucha to nieswoisty objaw, który może mieć wiele przyczyn — od przejściowych dolegliwości po stany wymagające diagnostyki.", sections:[
          ["Charakterystyka","W opisie bólu uwzględnia się lokalizację, czas trwania, charakter, nasilenie, czynniki nasilające i łagodzące oraz objawy towarzyszące."],
          ["Możliwe powiązania","Dolegliwości mogą wiązać się m.in. z przewodem pokarmowym, układem moczowym, narządami jamy brzusznej, infekcjami lub czynnikami pozajelitowymi."],
          ["Pytania pomocnicze","Gdzie dokładnie występuje ból? Kiedy się rozpoczął? Czy ma związek z posiłkiem? Czy występują gorączka, wymioty, krew w stolcu lub niezamierzona utrata masy ciała?"],
          ["Perspektywa żywieniowa","Warto analizować regularność posiłków, tolerancję produktów, nawodnienie i dzienniczek objawów. Nie należy jednak zakładać, że przyczyna bólu jest dietetyczna."]
        ], warning:"Nagły, silny lub narastający ból, omdlenie, krwawienie z przewodu pokarmowego, uporczywe wymioty lub objawy ostrego brzucha wymagają pilnej oceny medycznej." },
        { id:"bloating", name:"Wzdęcia", level:"Podstawowy", time:"6 min", description:"Uczucie pełności i rozpierania w jamie brzusznej, czasem związane ze zwiększoną ilością gazów.", sections:[
          ["Charakterystyka","Wzdęcia mogą być odczuwane subiektywnie lub współwystępować z widocznym powiększeniem obwodu brzucha."],
          ["Możliwe powiązania","Znaczenie mogą mieć m.in. sposób jedzenia, zaparcia, fermentacja składników pokarmowych, nadwrażliwość trzewna i niektóre choroby przewodu pokarmowego."],
          ["Perspektywa żywieniowa","Pomocna bywa analiza wielkości porcji, tempa jedzenia, napojów gazowanych i indywidualnej tolerancji produktów."]
        ]},
        { id:"constipation", name:"Zaparcia", level:"Podstawowy", time:"7 min", description:"Zaparcia mogą obejmować rzadkie wypróżnienia, twardy stolec lub trudności z jego oddawaniem.", sections:[
          ["Charakterystyka","Ocena obejmuje częstotliwość wypróżnień, konsystencję stolca, parcie i poczucie niepełnego wypróżnienia."],
          ["Możliwe czynniki","Niska podaż błonnika lub płynów, mała aktywność fizyczna, zmiana rutyny, leki i różne schorzenia."],
          ["Perspektywa żywieniowa","Znaczenie może mieć stopniowe zwiększanie błonnika, odpowiednie nawodnienie i regularność posiłków — z uwzględnieniem indywidualnej tolerancji."]
        ]},
        { id:"diarrhea", name:"Biegunka", level:"Średniozaawansowany", time:"7 min", description:"Biegunka oznacza oddawanie luźnych lub wodnistych stolców częściej niż zwykle.", sections:[
          ["Charakterystyka","Ważne są czas trwania, częstość, wygląd stolca, objawy towarzyszące i ryzyko odwodnienia."],
          ["Możliwe powiązania","Przyczyny obejmują infekcje, działania niepożądane leków, nietolerancje i choroby przewodu pokarmowego."],
          ["Perspektywa żywieniowa","Priorytetem jest uzupełnianie płynów i elektrolitów oraz obserwacja tolerancji pokarmów."]
        ]},
        { id:"heartburn", name:"Zgaga", level:"Podstawowy", time:"5 min", description:"Uczucie pieczenia za mostkiem, często związane z cofaniem się treści żołądkowej do przełyku.", sections:[
          ["Charakterystyka","Należy zwrócić uwagę na częstotliwość, porę występowania i związek z posiłkami lub pozycją ciała."],
          ["Perspektywa żywieniowa","Znaczenie mogą mieć wielkość i pora posiłków oraz indywidualne czynniki wyzwalające."]
        ]}
      ]},
      { title:"Objawy ogólne", items:[
        { id:"fatigue", name:"Zmęczenie", level:"Podstawowy", time:"6 min", description:"Zmęczenie jest objawem nieswoistym, który może mieć wiele przyczyn zdrowotnych i pozazdrowotnych.", sections:[
          ["Charakterystyka","Warto ocenić czas trwania, nasilenie, sen, stres, aktywność i wpływ na codzienne funkcjonowanie."],
          ["Możliwe powiązania","Wśród możliwych przyczyn są zaburzenia snu, niedokrwistość, choroby przewlekłe, zaburzenia nastroju i niedostateczna podaż energii."]
        ]}
      ]}
    ]
  },
  {
    id:"conditions", title:"Jednostki chorobowe", icon: Stethoscope, intro:"Uporządkowana wiedza o wybranych jednostkach chorobowych.",
    groups:[
      {title:"Przewód pokarmowy",items:[
        {id:"ibs",name:"Zespół jelita drażliwego (IBS)",level:"Średniozaawansowany",time:"12 min",description:"Zaburzenie interakcji jelito–mózg, w którym występują nawracające dolegliwości bólowe brzucha i zmiany rytmu wypróżnień.",sections:[
          ["Obraz kliniczny","Objawy mogą obejmować ból brzucha, wzdęcia, biegunkę, zaparcia lub ich naprzemienne występowanie."],
          ["Podejście żywieniowe","Postępowanie powinno być indywidualne. U części osób rozważa się czasową dietę low FODMAP prowadzoną etapowo i najlepiej pod opieką wykwalifikowanego specjalisty."],
          ["Ważne","Objawy alarmowe i podejrzenie innych chorób wymagają odpowiedniej diagnostyki. Materiał nie zastępuje konsultacji lekarskiej."]
        ]},
        {id:"gerd",name:"Choroba refluksowa przełyku",level:"Średniozaawansowany",time:"10 min",description:"Stan, w którym zarzucanie treści żołądkowej do przełyku powoduje uciążliwe objawy lub powikłania.",sections:[
          ["Objawy","Najczęściej zgaga i regurgitacja; możliwe są także objawy pozaprzełykowe."],
          ["Postępowanie","Znaczenie mają indywidualne czynniki nasilające, pora posiłków i ocena wskazań do leczenia."]
        ]}
      ]}
    ]
  },
  {
    id:"labs",title:"Diagnostyka laboratoryjna",icon:ClipboardList,intro:"Poznaj podstawowe badania, ich zastosowanie i ograniczenia.",
    groups:[{title:"Badania krwi",items:[
      {id:"cbc",name:"Morfologia krwi",level:"Podstawowy",time:"9 min",description:"Badanie oceniające m.in. krwinki czerwone, białe i płytki krwi.",sections:[
        ["Co obejmuje","Wyniki obejmują m.in. liczbę erytrocytów, stężenie hemoglobiny, hematokryt, indeksy krwinek czerwonych, leukocyty i płytki."],
        ["Interpretacja","Wynik należy interpretować z uwzględnieniem zakresów laboratorium, wieku, płci, objawów i historii pacjenta."],
        ["Ograniczenia","Sama morfologia nie pozwala ustalić wszystkich przyczyn niedokrwistości ani rozpoznać konkretnej choroby."]
      ]},
      {id:"ferritin",name:"Ferrytyna",level:"Średniozaawansowany",time:"8 min",description:"Białko związane z magazynowaniem żelaza; stężenie ferrytyny pomaga oceniać zapasy żelaza.",sections:[
        ["Znaczenie","Niskie stężenie często wskazuje na wyczerpanie zapasów żelaza."],
        ["Ograniczenia","Ferrytyna jest białkiem ostrej fazy i może wzrastać w stanach zapalnych, dlatego wynik wymaga kontekstu."]
      ]},
      {id:"crp",name:"CRP",level:"Podstawowy",time:"5 min",description:"Białko ostrej fazy wykorzystywane jako nieswoisty marker stanu zapalnego.",sections:[
        ["Znaczenie","CRP może wzrastać w wielu stanach zapalnych i infekcyjnych."],
        ["Ograniczenia","Nie wskazuje samodzielnie lokalizacji ani przyczyny stanu zapalnego."]
      ]}
    ]}]
  },
  {
    id:"nutrition",title:"Żywienie i dietoterapia",icon:Apple,intro:"Praktyczne podstawy żywienia i omawianie strategii dietetycznych.",
    groups:[{title:"Składniki odżywcze",items:[
      {id:"fiber",name:"Błonnik pokarmowy",level:"Podstawowy",time:"8 min",description:"Grupa składników pochodzenia roślinnego, które nie są trawione i wchłaniane w jelicie cienkim w pełni.",sections:[
        ["Rodzaje","Wyróżnia się m.in. frakcje rozpuszczalne i nierozpuszczalne, które różnią się właściwościami fizjologicznymi."],
        ["Źródła","Warzywa, owoce, pełne ziarna, nasiona roślin strączkowych, orzechy i nasiona."],
        ["Praktyka","Podaż należy zwiększać stopniowo, obserwując tolerancję i dbając o odpowiednie nawodnienie."]
      ]},
      {id:"protein",name:"Białko",level:"Podstawowy",time:"7 min",description:"Składnik odżywczy dostarczający aminokwasów niezbędnych do budowy i funkcjonowania organizmu.",sections:[
        ["Funkcje","Białko uczestniczy m.in. w budowie tkanek, działaniu enzymów, hormonów i układu odpornościowego."],
        ["Źródła","Produkty mleczne, jaja, ryby, mięso, rośliny strączkowe, tofu, orzechy i nasiona."]
      ]}
    ]}]
  }
];

function App(){
  const [activeNav,setActiveNav] = useState("home");
  const [category,setCategory] = useState(null);
  const [selected,setSelected] = useState(null);
  const [query,setQuery] = useState("");
  const [mobileOpen,setMobileOpen] = useState(false);
  const [saved,setSaved] = useState([]);
  const [level,setLevel] = useState("Wszystkie poziomy");

  const allItems = useMemo(()=>knowledge.flatMap(c=>c.groups.flatMap(g=>g.items.map(i=>({...i,category:c.title,group:g.title,categoryId:c.id})))),[]);
  const filtered = allItems.filter(i => (i.name+" "+i.description+" "+i.category).toLowerCase().includes(query.toLowerCase()) && (level==="Wszystkie poziomy" || i.level===level));

  function openCategory(c){setCategory(c);setSelected(null);setActiveNav("library");setMobileOpen(false)}
  function openItem(item){setSelected(item);setActiveNav("library");}
  function goHome(){setActiveNav("home");setCategory(null);setSelected(null);setMobileOpen(false)}
  const nav = [
    {id:"home",label:"Pulpit",icon:Home},
    {id:"library",label:"Baza wiedzy",icon:Library},
    {id:"courses",label:"Moje kursy",icon:GraduationCap},
    {id:"saved",label:"Zapisane",icon:Bookmark},
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?"open":""}`}>
      <div className="brand"><div className="brand-mark"><Apple size={21}/></div><div><b>NUTRI</b><span>ACADEMY</span></div><button className="icon-btn mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="workspace-label">STREFA EDUKACYJNA</div>
      <nav>{nav.map(n=><button key={n.id} className={`nav-item ${activeNav===n.id?"active":""}`} onClick={()=>{setActiveNav(n.id);setCategory(null);setSelected(null);setMobileOpen(false)}}><n.icon size={18}/>{n.label}{n.id==="library"&&<ChevronRight size={15} className="nav-end"/>}</button>)}</nav>
      <div className="sidebar-divider"/>
      <div className="workspace-label">BAZA TEMATYCZNA</div>
      {knowledge.map(c=><button key={c.id} className="nav-item category-nav" onClick={()=>openCategory(c)}><c.icon size={18}/><span>{c.title}</span></button>)}
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Potrzebujesz pomocy?</b><p>Ta sekcja będzie zawierać centrum pomocy dla kursantów.</p><button onClick={()=>alert("Centrum pomocy dodamy w kolejnym etapie.")}>Centrum pomocy <ChevronRight size={14}/></button></div>
        <div className="profile"><div className="avatar">MA</div><div className="profile-copy"><b>Maniu Admin</b><span>Podgląd demonstracyjny</span></div><Settings size={17} color="#8b9b95"/></div>
      </div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb"><span>Akademia</span><ChevronRight size={14}/><b>{selected?selected.name:category?.title||nav.find(n=>n.id===activeNav)?.label||"Pulpit"}</b></div><div className="top-actions"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);if(e.target.value){setActiveNav("library");setSelected(null);setCategory(null)}}} placeholder="Szukaj w bazie wiedzy..."/><kbd>⌘ K</kbd></div><button className="avatar small">MA</button></div></header>
      <div className="content">
        {activeNav==="home"&&<HomePage openCategory={openCategory} openItem={openItem} allItems={allItems}/>}
        {activeNav==="library"&&<LibraryPage category={category} selected={selected} query={query} setQuery={setQuery} filtered={filtered} level={level} setLevel={setLevel} openCategory={openCategory} openItem={openItem} back={()=>setSelected(null)}/>}
        {activeNav==="courses"&&<CoursesPage/>}
        {activeNav==="saved"&&<SavedPage saved={saved} allItems={allItems} openItem={openItem}/>}
      </div>
      <footer className="footer"><span>© 2026 Nutri Academy</span><span>Wersja demonstracyjna · Materiały edukacyjne</span></footer>
    </main>
  </div>
}

function HomePage({openCategory,openItem,allItems}){
  return <div className="page-wrap">
    <div className="welcome-banner"><div className="welcome-copy"><div className="eyebrow light"><Sparkles size={13}/> TWOJA PRZESTRZEŃ ROZWOJU</div><h1>Witaj w <em>Nutri Academy.</em></h1><p>Rozwijaj wiedzę, odkrywaj powiązania i ucz się dietetyki w uporządkowany sposób.</p><button className="banner-btn" onClick={()=>openCategory(knowledge[0])}>Odkrywaj bazę wiedzy <ChevronRight size={16}/></button></div><div className="banner-art"><div className="art-circle"><Apple size={76} strokeWidth={1.1}/></div><div className="art-pill pill-one"><Activity size={15}/> Wiedza oparta na nauce</div><div className="art-pill pill-two"><BookOpen size={15}/> Ucz się we własnym tempie</div></div></div>
    <div className="section-heading"><div><div className="eyebrow">CENTRUM WIEDZY</div><h2>Odkrywaj tematy</h2><p>Wybierz obszar, który chcesz dziś zgłębić.</p></div><span className="subtle-count">{knowledge.length} główne obszary</span></div>
    <div className="category-grid">{knowledge.map((c,i)=><button className="category-card" key={c.id} onClick={()=>openCategory(c)}><div className={`category-icon tint-${i}`}><c.icon size={23}/></div><div className="card-arrow"><ChevronRight size={17}/></div><h3>{c.title}</h3><p>{c.intro}</p><div className="card-meta"><span>{c.groups.reduce((n,g)=>n+g.items.length,0)} materiałów demonstracyjnych</span><span>Otwórz <ChevronRight size={13}/></span></div></button>)}</div>
    <div className="section-heading recent-heading"><div><div className="eyebrow">NA DOBRY POCZĄTEK</div><h2>Polecane materiały</h2></div><span className="subtle-count">Przykładowe treści</span></div>
    <div className="recommended-grid">{allItems.slice(0,3).map((item,i)=><button className="recommend-card" key={item.id} onClick={()=>openItem(item)}><div className={`recommend-art art-${i}`}><span>{item.category}</span><div>{i===0?<Activity/>:i===1?<Apple/>:<ClipboardList/>}</div></div><div className="recommend-body"><span className="mini-tag">{item.level}</span><h3>{item.name}</h3><p>{item.description}</p><div className="recommend-meta"><span><Clock3 size={13}/>{item.time}</span><span>Otwórz materiał <ChevronRight size={13}/></span></div></div></button>)}</div>
    <div className="disclaimer"><ShieldCheck size={18}/><p><b>Wiedza i odpowiedzialność.</b> Materiały mają charakter edukacyjny i nie zastępują indywidualnej porady medycznej, diagnostyki ani leczenia.</p></div>
  </div>
}

function LibraryPage({category,selected,query,setQuery,filtered,level,setLevel,openCategory,openItem,back}){
  if(selected) return <Article item={selected} back={back}/>;
  if(query.trim()) return <div className="page-wrap"><div className="eyebrow">WYNIKI WYSZUKIWANIA</div><h1 className="page-title">Wyszukiwarka wiedzy</h1><p className="page-subtitle">Wyniki dla: <b>„{query}”</b></p><div className="filter-row"><div className="filter-select"><select value={level} onChange={e=>setLevel(e.target.value)}><option>Wszystkie poziomy</option><option>Podstawowy</option><option>Średniozaawansowany</option><option>Ekspercki</option></select><ChevronDown size={15}/></div><span className="result-count">{filtered.length} wyników</span></div><ItemList items={filtered} openItem={openItem}/></div>;
  if(!category) return <div className="page-wrap"><div className="eyebrow">BIBLIOTEKA AKADEMII</div><h1 className="page-title">Baza wiedzy</h1><p className="page-subtitle">Wybierz kategorię, aby przejść do uporządkowanych materiałów edukacyjnych.</p><div className="category-grid">{knowledge.map((c,i)=><button className="category-card" key={c.id} onClick={()=>openCategory(c)}><div className={`category-icon tint-${i}`}><c.icon size={23}/></div><div className="card-arrow"><ChevronRight size={17}/></div><h3>{c.title}</h3><p>{c.intro}</p><div className="card-meta"><span>{c.groups.reduce((n,g)=>n+g.items.length,0)} materiałów</span><span>Otwórz <ChevronRight size={13}/></span></div></button>)}</div></div>;
  return <div className="page-wrap"><button className="back-link" onClick={()=>openCategory(null)}><ArrowLeft size={15}/> Wszystkie kategorie</button><div className="eyebrow">BAZA WIEDZY / {category.title.toUpperCase()}</div><h1 className="page-title">{category.title}</h1><p className="page-subtitle">{category.intro}</p>{category.groups.map(g=><section className="knowledge-group" key={g.title}><div className="group-heading"><h2>{g.title}</h2><span>{g.items.length} zagadnień</span></div><ItemList items={g.items.map(i=>({...i,category:category.title,group:g.title}))} openItem={openItem}/></section>)}</div>
}

function ItemList({items,openItem}){
  if(!items.length)return <div className="empty-state"><Search size={28}/><h3>Nie znaleziono materiałów</h3><p>Spróbuj zmienić wyszukiwaną frazę.</p></div>;
  return <div className="item-list">{items.map(item=><button className="knowledge-item" key={item.id} onClick={()=>openItem(item)}><div className="item-symbol"><FileText size={19}/></div><div className="item-copy"><b>{item.name}</b><span>{item.description}</span><div className="item-tags"><span>{item.level}</span><span><Clock3 size={12}/>{item.time}</span></div></div><ChevronRight size={18} className="item-chevron"/></button>)}</div>
}

function Article({item,back}){
  const [isSaved,setIsSaved]=useState(false);
  return <div className="article-wrap"><button className="back-link" onClick={back}><ArrowLeft size={15}/> Wróć do listy</button><div className="article-topline"><span className="eyebrow">MATERIAŁ EDUKACYJNY</span><span className="mini-tag">{item.level}</span></div><h1 className="article-title">{item.name}</h1><p className="article-lead">{item.description}</p><div className="article-meta"><span><Clock3 size={14}/>{item.time} czytania</span><span><BookOpen size={14}/>Materiał edukacyjny</span><button onClick={()=>setIsSaved(!isSaved)}><Bookmark size={14} fill={isSaved?"currentColor":"none"}/>{isSaved?"Zapisano":"Zapisz materiał"}</button></div><div className="article-layout"><article className="article-content">{item.sections.map(([title,text],i)=><section key={title}><div className="article-number">0{i+1}</div><div><h2>{title}</h2><p>{text}</p></div></section>)}{item.warning&&<div className="warning-box"><ShieldCheck size={19}/><div><b>Ważne informacje dotyczące bezpieczeństwa</b><p>{item.warning}</p></div></div>}<div className="source-note"><b>Uwaga redakcyjna</b><p>To przykładowy materiał demonstracyjny. Przed udostępnieniem kursantom treść wymaga weryfikacji merytorycznej, uzupełnienia źródeł i redakcji przez odpowiednio wykwalifikowaną osobę.</p></div></article><aside className="article-aside"><div className="aside-card"><div className="aside-icon"><GraduationCap size={20}/></div><b>Ucz się krok po kroku</b><p>W pełnej wersji kursu pojawią się materiały powiązane, grafiki, quizy i bibliografia.</p><button onClick={()=>alert("Moduł powiązanych materiałów dodamy w kolejnej wersji.")}>Powiązane materiały <ChevronRight size={14}/></button></div></aside></div></div>
}

function CoursesPage(){return <div className="page-wrap"><div className="eyebrow">STREFA KURSANTA</div><h1 className="page-title">Moje kursy</h1><p className="page-subtitle">W jednym miejscu znajdziesz wszystkie kupione i przypisane Ci kursy.</p><div className="empty-state large"><div className="empty-illustration"><GraduationCap size={34}/></div><h2>Twoja nauka zaczyna się tutaj</h2><p>W tej wersji demonstracyjnej nie ma jeszcze podłączonego systemu zakupów ani kont. Po wdrożeniu płatności pojawią się tu Twoje kursy i postępy.</p><button className="primary-btn" onClick={()=>alert("Katalog kursów i płatności wdrożymy w kolejnym etapie.")}>Przeglądaj ofertę <ChevronRight size={15}/></button></div></div>}
function SavedPage({saved,allItems,openItem}){const items=allItems.filter(i=>saved.includes(i.id));return <div className="page-wrap"><div className="eyebrow">TWOJA BIBLIOTEKA</div><h1 className="page-title">Zapisane materiały</h1><p className="page-subtitle">Szybki dostęp do treści, do których chcesz wrócić.</p><div className="empty-state"><Bookmark size={28}/><h3>Brak zapisanych materiałów</h3><p>W pełnej wersji zapisane materiały będą synchronizowane z Twoim kontem.</p></div></div>}

createRoot(document.getElementById("root")).render(<App/>);
