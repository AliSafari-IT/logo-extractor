# logo-extractor

A Next.js application that automatically retrieves website logos at multiple sizes using Google&apos;s favicon service.

## Overview

`logo-extractor` provides a clean app interface and a serverless API route for fetching website logos using domain names. It is built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- Fast logo retrieval with the Google favicon service
- Simple domain-based input UI
- Preview logos at 256×256
- Server-side image response with caching
- Lightweight Next.js App Router architecture

## Getting Started

Install dependencies:

```bash
cd logo-extractor
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Open `http://localhost:3000` in your browser.

## Usage

Type a website domain like `realo.be` and click `Get Logo`. The app will request `/api/logo?domain=<domain>&size=256&method=quick` or `/api/logo?domain=<domain>&size=256&method=robust` and render the returned logo.

## Project Structure

```
logo-extractor/
├── app/
│   ├── api/
│   │   └── logo/
│   │       └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── LogoDisplay.tsx
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## API

### GET `/api/logo`

Query parameters:

- `domain` (required) — website domain or URL
- `size` (optional) — target size for the extracted logo (default: `256`)

Example:

```bash
curl "http://localhost:3000/api/logo?domain=realo.be&size=256"
```
