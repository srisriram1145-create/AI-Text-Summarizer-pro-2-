# SUMMIFY AI — Smart Text Studio

A responsive text summarizer interface built with **HTML, CSS, and vanilla JavaScript**.

## Features

- Modern dark dashboard UI
- Short, balanced, and detailed summary modes
- Browser-based extractive summarization demo
- Key takeaways and keyword extraction
- Word, character, sentence, and reading-time statistics
- Load `.txt`, `.md`, and `.text` files
- Copy and download summary
- Sample text and responsive layout
- No build tools or package installation required

## Run locally

1. Download or clone this repository.
2. Open the folder in VS Code.
3. Open `index.html` in a browser, or use the **Live Server** extension.

## Publish on GitHub Pages

1. Create a public GitHub repository named `SUMMIFY-AI`.
2. Upload `index.html`, `style.css`, `script.js`, `README.md`, and the `assets` folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish the site.

## Important: demo vs real AI

This version is a **front-end demo**. Its summarizer ranks sentences using word frequency and sentence position in the browser. It does not call a trained AI model, and it does not upload text to a server.

To add genuine AI-generated summaries, connect a backend service to a hosted model/API. Keep API keys on the server; never place secret keys in `script.js` or a public GitHub repository.

## Supported upload formats

Plain text (`.txt`), Markdown (`.md`), and `.text` files. PDF/DOCX parsing is not included in this static version.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
