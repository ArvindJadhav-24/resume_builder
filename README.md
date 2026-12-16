ATS Resume Builder (ResumeForge)

A full-stack ATS-Friendly Resume Builder built with React (Vite + Tailwind CSS) and C# ASP.NET Core Web API (Entity Framework Core + SQLite). Designed to help job seekers create clean, single-column resumes that pass Applicant Tracking Systems (ATS), match job description keywords, and export as crisp vector PDFs.

Features

• User Authentication & Workspace Isolation: Secure account registration and login powered by ASP.NET Core Identity & JWT Bearer Authentication, saving each user's resume data in a SQLite database.
• ATS-Optimized Single-Column Layout: Clean typography, standard section headings (Summary, Technical Skills, Experience, Projects, Education), and zero parsing-breaking graphics or multi-column tables.
• Real-Time ATS Readiness Score: Evaluates contact completeness, summary length, categorized skills, and quantifiable impact metrics (%, numbers) as you type.
• Job Description Keyword Matcher: Paste any target job description to instantly see your keyword match rate, highlight matched terms, and add missing keywords to your skills section with one click.
• Live Split-Screen Editor & Vector PDF Export: Instant A4 live preview with font/color toggles and zero-dependency browser print-to-PDF export.

Tech Stack


Frontend

• React (Vite)
• Tailwind CSS v4
• JavaScript (ES6+)

Backend

• C# / ASP.NET Core Web API
• Entity Framework Core
• ASP.NET Core Identity & JWT Authentication
• SQLite (resumeforge.db)

Project Structure

Show Code
Download diagram SVG

Getting Started Locally


Prerequisites

• Node.js (v18 or higher)
• .NET SDK (v8.0 or higher)

1. Run the C# ASP.NET Core Backend

bash
cd ResumeForge.Api
dotnet restore
dotnet run
Use code with caution.
The API will start on http://localhost:5000 and automatically create the local SQLite database (resumeforge.db).

2. Run the React Frontend

Open a second terminal window:
bash
cd my-app
npm install
npm run dev
Use code with caution.
Open http://localhost:5173 in your browser, create an account, and start building your resume.

Exporting a Clean PDF

1. Click Export ATS PDF in the top bar of the Resume Editor.
2. Set Destination to Save as PDF.
3. Expand More settings and uncheck Headers and footers for a clean, margin-accurate document.