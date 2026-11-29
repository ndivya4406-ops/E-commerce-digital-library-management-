async function request(path, options = {}) {
  const token = localStorage.getItem("libraryToken");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(path, { ...options, headers });
  const text = await response.text();
  let data = text;
  try { data = text ? JSON.parse(text) : null; } catch {}
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || "Request failed";
    throw new Error(message);
  }
  return data;
}

export const api = {
  register: (body) => request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body) => request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  books: () => request("/books"),
  searchBooks: (title) => request(`/books/search?title=${encodeURIComponent(title)}`),
  addBook: (body) => request("/books/add", { method: "POST", body: JSON.stringify(body) }),
  reduceCopies: (id) => request(`/books/reduce/${id}`, { method: "PUT" }),
  increaseCopies: (id) => request(`/books/increase/${id}`, { method: "PUT" }),
  borrow: (body) => request("/borrow", { method: "POST", body: JSON.stringify(body) }),
  myBorrows: (userId) => request(`/borrow/${userId}`),
  returnBook: (id) => request(`/borrow/return/${id}`, { method: "PUT" }),
  fine: (days) => request(`/fine/calculate/${days}`)
};