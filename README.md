# SWF Crypt

*Where dead Flash rests, and rises.*

**SWF Crypt** is a Flash preservation and static autopsy workbench. Upload or select an `.swf` file, inspect its structure and Ruffle compatibility report, track review/ingestion status, and play supported artifacts directly in the browser.

Built solo for **Kiroween 2026** using **Kiro**.

> **Preservation & Safety Note:** SWF Crypt is an inspection, archival, and playback tool. It does not unpack or bypass protection on SWF files.

## Live Demo

- **Web App:** [swf-crypt.vercel.app](https://swf-crypt.vercel.app)

## Features

- **Archive & Search:** Browse, search, and filter SWF artifacts across ActionScript versions, verdicts, and years (supporting live API mode and demo mode).
- **Upload & Deduplication:** Submit `.swf` files with metadata, license, and provenance details, backed by SHA-256 deduplication and autopsy job tracking.
- **Static Autopsy & Compatibility:** Inspect parsed metadata, structural details, file size, review status, and Ruffle compatibility signals.
- **In-Browser Playback:** Play supported SWF artifacts in the browser using Ruffle.

## Tech Stack

- **Backend:** C#, ASP.NET Core, Entity Framework Core, SQLite
- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Playback & Tooling:** Ruffle, Docker, GitHub Actions

## Getting Started

### Backend

```bash
cd backend
dotnet run --project SwfCrypt.Api
