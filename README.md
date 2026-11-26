# DynamicEye Bug Tracker

## Project Overview

A simple bug tracking web application developed for the Dynamic Eye Technology Junior Developer Program.

The application allows users to report, view, edit, delete and filter bugs.

## Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- localStorage
- Git and GitHub

## Features

- Add bug reports.
- Edit and delete existing bugs.
- Colored severity badges.
- Filter by status and severity.
- Persistent browser storage.
- Form validation.
- Responsive mobile design.

## Project Structure

- `index.html` — Application structure.
- `style.css` — Styling and responsive design.
- `script.js` — Application logic.
- `README.md` — Project documentation.

## How to Run

1. Download or clone the repository.
2. Open the project folder.
3. Start a local static preview and open the URL it provides. For example, if
   Python 3 is already installed, run this command from the project folder.

   ```sh
   python -m http.server 8000 --bind 127.0.0.1
   ```

4. Open `http://127.0.0.1:8000/` in your browser. Press Ctrl+C in the terminal
   when you want to stop the preview.

The app uses HTML, CSS and vanilla JavaScript. Any static web server can serve
it. Reports stay in the browser profile and origin where they were saved, so
keep using the same address and port to see them. Opening `index.html` directly
uses a file URL, where storage behavior varies by browser. To retain access to
reports created at an earlier address, open the app at that address in the same
browser profile. When the app first opens on that origin, it validates the old
saved list before copying it to the new storage key. If validation fails, the
app shows an error and preserves the original data.

## What I Learned

- Creating and styling HTML forms.
- Manipulating the DOM using JavaScript.
- Handling events and user input.
- Working with arrays and objects.
- Storing and retrieving data using localStorage.
- Implementing CRUD operations.
- Creating responsive layouts.
- Using Git for version control.

## Future Improvements

- Keyword search.
- Dark mode.
- Export bug reports to CSV.
