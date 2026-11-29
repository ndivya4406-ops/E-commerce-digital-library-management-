import { useEffect, useMemo, useState } from "react";
import { api } from "./api";

const emptyBook = { title: "", author: "", category: "", totalCopies: 1, availableCopies: 1 };

function App() {
  const [token, setToken] = useState(localStorage.getItem("libraryToken"));
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("libraryUser") || "null"));
  const [page, setPage] = useState("dashboard");
  const [notice, setNotice] = useState(null);

  function show(message, type = "success") {
    setNotice({ message, type });
    setTimeout(() => setNotice(null), 3500);
  }

  function loggedIn(username, jwt) {
    localStorage.setItem("libraryToken", jwt);
    localStorage.setItem("libraryUser", JSON.stringify(username));
    setToken(jwt);
    setUser(username);
    setPage("dashboard");
  }

  function logout() {
    localStorage.removeItem("libraryToken");
    localStorage.removeItem("libraryUser");
    localStorage.removeItem("libraryUserId");
    setToken(null); setUser(null);
  }

  if (!token) return <Auth onLogin={loggedIn} show={show} />;

  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} user={user} logout={logout} />
      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">LIBRARY SERVICE MANAGEMENT</div>
            <h1>{pageTitle(page)}</h1>
          </div>
          <div className="user-chip"><span className="avatar">{String(user || "U").slice(0,1).toUpperCase()}</span>{user}</div>
        </header>
        {notice && <div className={`notice ${notice.type}`}>{notice.message}</div>}
        {page === "dashboard" && <Dashboard setPage={setPage} />}
        {page === "books" && <Books show={show} />}
        {page === "borrowed" && <Borrowed show={show} />}
        {page === "add-book" && <AddBook show={show} setPage={setPage} />}
        {page === "fine" && <Fine show={show} />}
        {page === "profile" && <Profile show={show} />}
      </main>
    </div>
  );
}

function pageTitle(page) {
  return ({ dashboard: "Dashboard", books: "Books", borrowed: "My Borrowed Books", "add-book": "Add a Book", fine: "Fine Calculator", profile: "Profile" })[page] || "Library";
}

function Sidebar({ page, setPage, user, logout }) {
  const items = [
    ["dashboard", "⌂", "Dashboard"],
    ["books", "▤", "Browse Books"],
    ["borrowed", "↗", "My Borrowed Books"],
    ["add-book", "+", "Add Book"],
    ["fine", "₹", "Fine Calculator"],
    ["profile", "◉", "Profile"]
  ];
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark">L</div><div><strong>Libra</strong><span>Library System</span></div></div>
    <nav>{items.map(([id, icon, label]) => <button className={page === id ? "nav active" : "nav"} onClick={() => setPage(id)} key={id}><span>{icon}</span>{label}</button>)}</nav>
    <div className="side-bottom">
      <div className="mini-user"><span className="avatar small">{String(user || "U").slice(0,1).toUpperCase()}</span><div><b>{user}</b><small>Member</small></div></div>
      <button className="logout" onClick={logout}>↪ Sign out</button>
    </div>
  </aside>;
}

function Dashboard({ setPage }) {
  const [books, setBooks] = useState([]);
  useEffect(() => { api.books().then(setBooks).catch(() => {}); }, []);
  const available = books.reduce((n,b) => n + Number(b.availableCopies || 0), 0);
  return <section>
    <div className="hero">
      <div><span className="pill">WELCOME BACK</span><h2>Find your next<br /><em>great read.</em></h2><p>Browse the library collection, borrow a book, and keep track of your returns.</p><button className="primary" onClick={() => setPage("books")}>Browse collection →</button></div>
      <div className="hero-art"><div className="book-stack"><i></i><i></i><i></i></div></div>
    </div>
    <div className="stats">
      <Stat label="Books in catalog" value={books.length} icon="▤" />
      <Stat label="Available copies" value={available} icon="✓" />
      <Stat label="Library services" value="4" icon="✦" />
    </div>
    <div className="section-head"><div><h3>Quick actions</h3><p>Everything you need in one place.</p></div></div>
    <div className="quick-grid">
      <Quick title="Browse books" text="Search and view the collection." icon="⌕" onClick={() => setPage("books")} />
      <Quick title="My borrowed books" text="See your active and returned books." icon="↗" onClick={() => setPage("borrowed")} />
      <Quick title="Calculate fine" text="Check late-return charges." icon="₹" onClick={() => setPage("fine")} />
    </div>
  </section>;
}
function Stat({label,value,icon}) { return <div className="stat"><span className="stat-icon">{icon}</span><div><b>{value}</b><small>{label}</small></div></div>; }
function Quick({title,text,icon,onClick}) { return <button className="quick" onClick={onClick}><span>{icon}</span><div><b>{title}</b><small>{text}</small></div><strong>→</strong></button>; }

function Books({ show }) {
  const [books, setBooks] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); const promise = q.trim() ? api.searchBooks(q.trim()) : api.books(); promise.then(setBooks).catch(e => show(e.message, "error")).finally(() => setLoading(false)); };
  useEffect(load, []);
  return <section>
    <div className="toolbar"><div><p className="muted">Explore the collection</p><h2 className="section-title">All books</h2></div><div className="search"><span>⌕</span><input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && load()} placeholder="Search by title..." /><button onClick={load}>Search</button></div></div>
    {loading ? <div className="empty">Loading books…</div> : books.length === 0 ? <div className="empty">No books found.</div> :
      <div className="book-grid">{books.map(b => <BookCard key={b.id} book={b} show={show} onChanged={load} />)}</div>}
  </section>;
}

function BookCard({ book, show, onChanged }) {
  const [busy, setBusy] = useState(false);
  async function borrow() {
    const userId = localStorage.getItem("libraryUserId");
    if (!userId) return show("Set your numeric User ID in Profile before borrowing.", "error");
    if (!book.availableCopies) return show("No available copies.", "error");
    setBusy(true);
    try { await api.borrow({ userId: Number(userId), bookId: Number(book.id) }); show("Book borrowed successfully."); onChanged(); }
    catch(e) { show(e.message, "error"); } finally { setBusy(false); }
  }
  return <article className="book-card">
    <div className="cover"><span>{String(book.title || "B").slice(0,1).toUpperCase()}</span></div>
    <div className="book-info"><span className="category">{book.category || "GENERAL"}</span><h3>{book.title}</h3><p>by {book.author}</p>
      <div className="book-foot"><span className={book.availableCopies > 0 ? "available" : "unavailable"}>{book.availableCopies > 0 ? `${book.availableCopies} available` : "Unavailable"}</span>
      <button disabled={busy || !book.availableCopies} className="small-primary" onClick={borrow}>{busy ? "..." : "Borrow"}</button></div>
    </div>
  </article>;
}

function Borrowed({ show }) {
  const [id, setId] = useState(localStorage.getItem("libraryUserId") || "");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const load = async () => { if (!id) return show("Enter your User ID first.", "error"); localStorage.setItem("libraryUserId", id); setLoading(true); try { setRows(await api.myBorrows(id)); } catch(e) { show(e.message, "error"); } finally { setLoading(false); } };
  return <section><div className="toolbar"><div><p className="muted">Your reading activity</p><h2 className="section-title">Borrowed books</h2></div><div className="inline-form"><input value={id} onChange={e=>setId(e.target.value)} placeholder="User ID" /><button className="primary compact" onClick={load}>Load</button></div></div>
    {loading ? <div className="empty">Loading…</div> : rows.length === 0 ? <div className="empty">No borrowing records loaded.</div> : <div className="table-wrap"><table><thead><tr><th>ID</th><th>Book ID</th><th>Borrowed</th><th>Due</th><th>Returned</th><th></th></tr></thead><tbody>{rows.map(r=><BorrowRow key={r.id} row={r} show={show} onChanged={load}/>)}</tbody></table></div>}</section>;
}
function BorrowRow({row,show,onChanged}) {
  const returned = !!row.returnDate;
  async function ret(){try{await api.returnBook(row.id);show("Book returned.");onChanged();}catch(e){show(e.message,"error")}}
  return <tr><td>#{row.id}</td><td>#{row.bookId}</td><td>{row.borrowDate || "—"}</td><td>{row.dueDate || "—"}</td><td>{row.returnDate || (returned ? "Yes" : "Active")}</td><td>{!returned && <button className="table-btn" onClick={ret}>Return</button>}</td></tr>;
}

function AddBook({ show, setPage }) {
  const [book, setBook] = useState(emptyBook);
  const [saving,setSaving]=useState(false);
  function change(e){setBook({...book,[e.target.name]: e.target.name.includes("Copies") ? Number(e.target.value) : e.target.value})}
  async function submit(e){e.preventDefault();setSaving(true);try{await api.addBook(book);show("Book added successfully.");setBook(emptyBook);setPage("books")}catch(e){show(e.message,"error")}finally{setSaving(false)}}
  return <section className="form-page"><div className="form-card"><div className="form-heading"><span className="pill">CATALOG</span><h2>Add a new book</h2><p>Enter the book details below.</p></div><form onSubmit={submit}><label>Title<input required name="title" value={book.title} onChange={change}/></label><label>Author<input required name="author" value={book.author} onChange={change}/></label><div className="two"><label>Category<input name="category" value={book.category} onChange={change}/></label><label>Total copies<input required type="number" min="1" name="totalCopies" value={book.totalCopies} onChange={change}/></label></div><label>Available copies<input required type="number" min="0" name="availableCopies" value={book.availableCopies} onChange={change}/></label><button className="primary full" disabled={saving}>{saving ? "Saving..." : "Add book"}</button></form></div></section>;
}

function Fine({show}) {
  const [days,setDays]=useState(0); const [result,setResult]=useState(null);
  async function calc(e){e.preventDefault();try{setResult(await api.fine(days))}catch(e){show(e.message,"error")}}
  return <section className="form-page"><div className="fine-card"><span className="pill">FINE SERVICE</span><h2>Calculate late-return fine</h2><p>Enter the number of late days. The backend will calculate the amount.</p><form onSubmit={calc}><label>Late days<input type="number" min="0" value={days} onChange={e=>setDays(Number(e.target.value))}/></label><button className="primary full">Calculate</button></form>{result && <div className="fine-result"><small>CALCULATED FINE</small><b>₹{Number(result.amount ?? 0).toFixed(2)}</b><span>{result.lateDays ?? days} late day(s)</span></div>}</div></section>;
}

function Profile({show}) {
  const [id,setId]=useState(localStorage.getItem("libraryUserId") || "");
  function save(e){e.preventDefault();localStorage.setItem("libraryUserId",id);show("User ID saved.");}
  return <section className="form-page"><div className="form-card"><span className="pill">ACCOUNT</span><h2>Profile</h2><p>Your login token is stored locally for API requests.</p><label>Username<input value={String(JSON.parse(localStorage.getItem("libraryUser") || '""'))} disabled /></label><form onSubmit={save}><label>Your numeric User ID<input type="number" min="1" value={id} onChange={e=>setId(e.target.value)} placeholder="Example: 1" required/></label><p className="hint">The current backend login response returns only a JWT, so the frontend uses this User ID when calling the borrow service.</p><button className="primary full">Save User ID</button></form></div></section>;
}

function Auth({onLogin,show}) {
  const [mode,setMode]=useState("login"); const [form,setForm]=useState({username:"",password:"",role:"USER"}); const [busy,setBusy]=useState(false);
  async function submit(e){e.preventDefault();setBusy(true);try{if(mode==="register"){await api.register(form);show("Registration successful. You can now log in.");setMode("login")}else{const result=await api.login({username:form.username,password:form.password});if(typeof result==="string" && result.toLowerCase().includes("invalid")) throw new Error(result);onLogin(form.username,result)}}catch(e){show(e.message,"error")}finally{setBusy(false)}}
  return <div className="auth"><div className="auth-visual"><div className="auth-logo">L</div><span className="pill light">LIBRARY SERVICE MANAGEMENT</span><h1>Read more.<br/><em>Discover more.</em></h1><p>A clean, simple way to manage books, borrowing and returns.</p><div className="quote">“A room without books is like a body without a soul.”</div></div><div className="auth-form"><div className="auth-box"><div className="auth-title"><span className="eyebrow">WELCOME</span><h2>{mode==="login"?"Sign in":"Create account"}</h2><p>{mode==="login"?"Access your library dashboard.":"Register a new library account."}</p></div><form onSubmit={submit}><label>Username<input required value={form.username} onChange={e=>setForm({...form,username:e.target.value})} /></label><label>Password<input required type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></label>{mode==="register" && <label>Role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="USER">USER</option><option value="ADMIN">ADMIN</option></select></label>}<button className="primary full" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Register"}</button></form><button className="switch" onClick={()=>setMode(mode==="login"?"register":"login")}>{mode==="login"?"New here? Create an account":"Already registered? Sign in"}</button></div></div></div>;
}

export default App;