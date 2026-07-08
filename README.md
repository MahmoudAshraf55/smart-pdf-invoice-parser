# Smart PDF Invoice Parser

A production-ready micro SaaS that instantly extracts supplier, date, line items, and totals from text-based PDF invoices and exports them to Excel.

![Smart PDF Invoice Parser Screenshot](./screenshot.png)

## Features

- Drag & drop PDF invoice upload
- Extracts supplier name, invoice date, line items, and grand total
- Regex-based parser resilient to common invoice layouts
- One-click export to Excel (.xlsx) with CSV fallback
- Premium Tailwind CSS dashboard UI
- Accessible semantic HTML and ARIA labels

## Tech Stack

- Next.js 14 App Router
- React + Tailwind CSS
- react-dropzone
- pdf-parse
- xlsx
- Lucide React

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and upload a text-based PDF invoice.

## Demo File

Use `sample-invoice.pdf` included in this repo to test the parser.

## Deploy

## Live Demo

Try it live on Vercel:  
**https://smart-pdf-invoice-parser-app.vercel.app**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/MahmoudAshraf55/smart-pdf-invoice-parser)

## License

MIT
