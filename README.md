# 🚀 Web Development Projects

Four front-end projects built with **HTML, CSS and vanilla JavaScript**.

| # | Project | What it does | Folder |
|---|---|---|---|
| 1 | 👩‍💻 Interactive Portfolio | Personal developer website | `interactive-portfolio/` |
| 2 | ✅ TaskFlow | Task manager with focus timer | `task_manager/` |
| 3 | ⛅ Weather App | Live weather, forecast and air quality | `weather_app/` |
| 4 | 🛒 PickCart | Online shopping front end | `E-Commerce -cart/` |

---

## 1. 👩‍💻 Interactive Portfolio

A single-page portfolio introducing my background, skills and projects.

**Features**
- Home, About, Skills, Education, Projects and Contact sections
- Navigation that highlights the current section
- Dark and light mode, remembered between visits
- Typing animation for role titles
- Sections that fade in on scroll
- Animated skill bars
- Project filtering by category

**Concepts used:** DOM manipulation, `IntersectionObserver`, `localStorage`, CSS Grid

---

## 2. ✅ TaskFlow

A task manager for organising work, personal and study tasks.

**Features**
- Add tasks with a category, priority and due date
- Edit by button or double-click, delete with undo, and clear completed tasks
- Search, filter by status or category, and sort by due date or priority
- Drag-and-drop reordering in manual sort
- Progress bar with total, active and completed counts
- Due-today, due-tomorrow and overdue labels
- 25-minute focus timer with 5-minute breaks and session counts per task
- Light and dark themes and a background selector
- Time-based greeting and confetti on task completion

**Concepts used:** Event delegation, HTML Drag and Drop API, array methods, `localStorage`

---

## 3. ⛅ Weather App

Shows weather for any city or for your current location.

**Features**
- Search by city or use device location
- Temperature, feels-like, humidity, wind and conditions
- Local time of the searched city
- Daily forecast for the coming days
- Background that changes with the weather
- "What should I wear?" suggestions
- Air quality rating with PM2.5 level
- 24-hour temperature chart in 3-hour steps
- Messages for loading and errors

**Concepts used:** `fetch`, `async/await`, `Promise.all`, Geolocation API

**API:** [OpenWeatherMap](https://openweathermap.org/api)

---

## 4. 🛒 PickCart

A shopping front end using live product data.

**Features**
- Product grid with star ratings and detail popups
- Search, category filters and a maximum price slider
- Sort by price or rating
- Wishlist
- Slide-out cart with quantity controls and automatic totals
- Demo checkout with order confirmation (no real payment)
- Dark mode and notification messages
- Cart, wishlist and theme saved in the browser

**Concepts used:** REST API, `<dialog>`, Popover API, CSS Grid, `localStorage`

**API:** [FakeStoreAPI](https://fakestoreapi.com)

---

## ▶️ Getting Started

1. Clone or download this repository and open it in VS Code.
2. For the Weather App, create `weather_app/config.js`:
   ```js
   const API_KEY = "your_api_key";
   ```
3. Right-click a project's `index.html` and choose **Open with Live Server**.

## 👤 Author

**Pavana**, Computer Science Engineering student and aspiring AI engineer
