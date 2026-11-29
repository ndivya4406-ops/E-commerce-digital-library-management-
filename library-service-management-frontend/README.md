# Library Service Management — Frontend

React + Vite frontend created for the uploaded Spring Boot microservices project.

## Requirements
- Node.js 18+ (Node 20+ recommended)
- Backend services running, especially API Gateway on `http://localhost:8080`

## Run
```bash
npm install
npm run dev
```
Then open the URL printed by Vite (normally http://localhost:5173).

## Backend
The Vite development server proxies:
- `/auth` -> http://localhost:8080
- `/books` -> http://localhost:8080
- `/borrow` -> http://localhost:8080
- `/fine` -> http://localhost:8080

Start Eureka and the backend services from the original project before using API features.

## Important note about user ID
The uploaded auth service's login endpoint returns a JWT string but does not return the user's database ID. The borrow API requires `userId`, so this frontend includes a Profile field where you can enter your numeric user ID. That ID is saved in localStorage and used for borrowing and loading borrowed books.

## Included screens
- Login / Register
- Dashboard
- Browse/search books
- Borrow a book
- My borrowed books / return
- Add book
- Fine calculator
- Profile / user ID
