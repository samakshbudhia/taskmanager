# Task Manager

Task Manager is a simple, browser-based app for keeping projects and their tasks organized. It uses HTML, CSS, and JavaScript, with no framework or build tools required.

## Features

- Create, rename, and delete projects
- Add, edit, and remove tickets
- Set a high, medium, or low priority for each ticket
- Search tickets by title or description
- Filter tickets by priority
- Mark tickets as pending or complete
- Track how many tickets are complete in each project
- Keep projects and tickets saved between visits
- Use the app comfortably on smaller screens
- Navigate the ticket dialog with a keyboard

## Getting Started

There is no build step or dependency to install.

1. Open `index.html` directly in a browser, or
2. Serve the project locally:

   ```bash
   python3 -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

## Usage

1. Enter a project name in the sidebar and click **Create project**.
2. Select the project to open it.
3. Click **Create ticket** to add a title, description, and priority.
4. Use the controls on each ticket to edit or delete it, or mark it complete.
5. Use the search field and priority filter to narrow down the ticket list.

## Data Storage

Projects and tickets are saved in your browser under the Local Storage key `taskManagerData`. Clearing this site's browser data will remove your saved tasks.

## Project Files

- `index.html` - Application structure and ticket modal
- `style.css` - Layout, responsive design, and component styles
- `script.js` - Project and ticket logic, validation, filtering, and persistence
