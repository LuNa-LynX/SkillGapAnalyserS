import React, { useState } from 'react';
import axios from 'axios';
import {
  Upload, FileText, CheckCircle, AlertTriangle, FileUp,
  LayoutTemplate, Printer, Plus, Trash2, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/* ════════════════════════════════════════════════════════════════
   SHARED HELPERS
═══════════════════════════════════════════════════════════════ */
const esc  = (s='') => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const li   = (text)  => `<li style="margin:3px 0;word-break:break-word;">${esc(text.replace(/^[-•]\s*/,''))}</li>`;
const liArr= (arr)   => arr.map(v=>li(v)).join('');
const buls = (text)  => text.split('\n').filter(l=>l.trim()).map(l=>li(l)).join('');

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 1 — CLASSIC BOX
   Times New Roman, outer border, two-column skills table.
   Faithful to the user's original sample (SURYA G style).
═══════════════════════════════════════════════════════════════ */
const template1 = {
  id: 'classic', name: 'Classic Box', accent: '#1e3a8a',
  tagline: 'Outer border, Times New Roman, two-column skills — the classic professional format.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><title>${esc(d.fullName)} – Resume</title>
<style>
  @page { size:A4 portrait; margin:10mm 12mm; }
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body {
    font-family:'Times New Roman',Times,serif;
    font-size:11pt; color:#000; background:#fff;
    line-height:1.5;
    -webkit-print-color-adjust:exact; print-color-adjust:exact;
  }
  .page {
    border:1.5px solid #000;
    padding:12px 16px;
    width:100%;
    min-height:calc(297mm - 20mm);
  }
  .name  { text-align:center; font-size:18pt; font-weight:bold; text-transform:uppercase; letter-spacing:1.5px; }
  .cline { text-align:center; font-size:10pt; margin-top:3px; color:#111; }
  .hdiv  { border-top:1px solid #000; margin:5px 0 0; }
  .sh    { font-size:11pt; font-weight:bold; text-decoration:underline; margin:10px 0 4px; display:block; }
  p      { font-size:11pt; text-align:justify; line-height:1.5; word-break:break-word; }
  ul     { margin-left:16px; padding:0; }
  li     { font-size:11pt; text-align:justify; line-height:1.5; word-break:break-word; margin:2px 0; }
  /* Two-column skills table */
  .sk-table { width:100%; border-collapse:collapse; table-layout:fixed; }
  .sk-table td { vertical-align:top; width:50%; padding-right:6px; }
  .sk-table td:last-child { padding-right:0; padding-left:6px; }
  .sub   { font-size:11pt; font-weight:bold; text-decoration:underline; display:block; margin-bottom:4px; }
  /* Projects */
  .prow  { width:100%; border-collapse:collapse; margin-bottom:2px; }
  .prow td { vertical-align:top; }
  .pt    { font-weight:bold; font-size:11pt; }
  .pd    { font-size:10.5pt; text-align:right; white-space:nowrap; padding-left:8px; }
</style>
</head>
<body>
<div class="page">

  <!-- HEADER -->
  <div class="name">${esc(d.fullName||'YOUR NAME')}</div>
  <div class="cline">| <strong>Email:</strong> ${esc(d.email)} &nbsp;|&nbsp; <strong>Phone:</strong> ${esc(d.phone)} |</div>
  ${d.links ? `<div class="cline">| ${esc(d.links)} |</div>` : ''}
  <div class="hdiv"></div>

  <!-- OBJECTIVE -->
  ${d.objective ? `<span class="sh">Objective:</span><p>${esc(d.objective)}</p>` : ''}

  <!-- EDUCATION -->
  ${d.eduDegree ? `
  <span class="sh">Education:</span>
  <p><strong>${esc(d.eduDegree)}</strong> | ${esc(d.eduCollege)}<br/>
  [ ${esc(d.eduYear)} ] &nbsp;|&nbsp; [<strong>CGPA:</strong> ${esc(d.eduCGPA)}]</p>
  ` : ''}

  <!-- KEY SKILLS — two-column table -->
  ${(d.funcSkills.length || d.profSkills.length) ? `
  <span class="sh">Key Skills:</span>
  <table class="sk-table">
    <tr>
      <td>
        <span class="sub">Functional Skills:</span>
        <ul>
          ${d.funcSkills.map(s=>`<li>${s.label?`<strong>${esc(s.label)}:</strong> `:''}${esc(s.value)}</li>`).join('')}
        </ul>
      </td>
      <td>
        <span class="sub">Professional Skills:</span>
        <ul>
          ${d.profSkills.map(s=>`<li>${s.label?`<strong>${esc(s.label)}:</strong> `:''}${esc(s.value)}</li>`).join('')}
        </ul>
      </td>
    </tr>
  </table>
  ` : ''}

  <!-- PROJECTS -->
  ${d.projects.length ? `
  <span class="sh">Projects:</span>
  ${d.projects.map(p=>`
    <table class="prow"><tr>
      <td><span class="pt">${esc(p.title)}</span></td>
      ${p.date ? `<td class="pd">${esc(p.date)}</td>` : ''}
    </tr></table>
    <p style="margin-top:2px;">${esc(p.desc).replace(/\n/g,'<br/>')}</p>
  `).join('<div style="margin-bottom:8px;"></div>')}
  ` : ''}

  <!-- CERTIFICATIONS -->
  ${d.certifications.length ? `
  <span class="sh">Certifications:</span>
  <ul>${liArr(d.certifications)}</ul>
  ` : ''}

  <!-- WORKSHOPS -->
  ${d.workshops.length ? `
  <span class="sh">Workshops Attended:</span>
  <ul>${liArr(d.workshops)}</ul>
  ` : ''}

  <!-- ACHIEVEMENTS -->
  ${d.achievements.length ? `
  <span class="sh">Achievements:</span>
  <ul>${liArr(d.achievements)}</ul>
  ` : ''}

</div>
</body></html>`,
};

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 2 — MODERN SIDEBAR
   Table-based two-column (dark left, white right). No flexbox.
═══════════════════════════════════════════════════════════════ */
const template2 = {
  id: 'modern', name: 'Modern Sidebar', accent: '#6d28d9',
  tagline: 'Dark left sidebar for skills & contact. Clean white right panel for content.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><title>${esc(d.fullName)} – Resume</title>
<style>
  @page { size:A4 portrait; margin:0; }
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body {
    font-family:Arial,Helvetica,sans-serif;
    font-size:10pt; color:#000; background:#fff;
    -webkit-print-color-adjust:exact; print-color-adjust:exact;
  }
  /* Outer table — two columns */
  .main-table { width:100%; border-collapse:collapse; min-height:297mm; }
  .left-col   { width:35%; background:#1e293b; vertical-align:top; padding:24px 16px; }
  .right-col  { width:65%; background:#fff;    vertical-align:top; padding:24px 20px; }
  /* LEFT column styles */
  .l-name   { color:#fff; font-size:16pt; font-weight:bold; line-height:1.2; word-break:break-word; }
  .l-role   { color:#94a3b8; font-size:9pt; margin-top:4px; }
  .l-sh     { color:#7c3aed; font-size:8.5pt; font-weight:bold; text-transform:uppercase;
               letter-spacing:1.5px; border-bottom:1px solid #334155;
               padding-bottom:4px; margin:14px 0 6px; display:block; }
  .l-item   { color:#cbd5e1; font-size:9.5pt; margin:3px 0; word-break:break-word; line-height:1.4; }
  .l-item::before { content:"▸ "; color:#7c3aed; }
  .l-bold   { color:#e2e8f0; font-weight:bold; }
  /* RIGHT column styles */
  .r-sh {
    font-size:11pt; font-weight:bold; color:#1e293b;
    text-transform:uppercase; letter-spacing:1px;
    border-bottom:2px solid #7c3aed; padding-bottom:3px;
    margin:12px 0 6px; display:block;
  }
  .r-sh:first-child { margin-top:0; }
  .r-p  { font-size:10pt; text-align:justify; line-height:1.5; color:#374151; word-break:break-word; }
  .r-edu-deg   { font-weight:bold; font-size:10.5pt; word-break:break-word; }
  .r-edu-meta  { font-size:9.5pt; color:#6b7280; margin-top:2px; }
  /* Project row */
  .p-header { width:100%; border-collapse:collapse; margin-bottom:2px; }
  .p-title  { font-weight:bold; font-size:10.5pt; }
  .p-date   { font-size:9.5pt; color:#6b7280; text-align:right; white-space:nowrap; }
  ul        { margin-left:16px; }
  li        { font-size:10pt; margin:2px 0; line-height:1.5; word-break:break-word; color:#374151; }
</style>
</head>
<body>
<table class="main-table">
<tr>
  <!-- LEFT SIDEBAR -->
  <td class="left-col">
    <div class="l-name">${esc(d.fullName||'YOUR NAME')}</div>
    <div class="l-role">Aspiring Professional</div>

    <span class="l-sh">Contact</span>
    ${d.email  ? `<div class="l-item">${esc(d.email)}</div>`  : ''}
    ${d.phone  ? `<div class="l-item">${esc(d.phone)}</div>`  : ''}
    ${d.links  ? `<div class="l-item">${esc(d.links)}</div>`  : ''}

    ${d.funcSkills.length ? `
    <span class="l-sh">Functional Skills</span>
    ${d.funcSkills.map(s=>`<div class="l-item">${s.label?`<span class="l-bold">${esc(s.label)}: </span>`:''}${esc(s.value)}</div>`).join('')}
    ` : ''}

    ${d.profSkills.length ? `
    <span class="l-sh">Professional Skills</span>
    ${d.profSkills.map(s=>`<div class="l-item">${s.label?`<span class="l-bold">${esc(s.label)}: </span>`:''}${esc(s.value)}</div>`).join('')}
    ` : ''}

    ${d.certifications.length ? `
    <span class="l-sh">Certifications</span>
    ${d.certifications.map(c=>`<div class="l-item">${esc(c)}</div>`).join('')}
    ` : ''}

    ${d.workshops.length ? `
    <span class="l-sh">Workshops</span>
    ${d.workshops.map(w=>`<div class="l-item">${esc(w)}</div>`).join('')}
    ` : ''}

    ${d.achievements.length ? `
    <span class="l-sh">Achievements</span>
    ${d.achievements.map(a=>`<div class="l-item">${esc(a)}</div>`).join('')}
    ` : ''}
  </td>

  <!-- RIGHT CONTENT -->
  <td class="right-col">
    ${d.objective ? `
    <span class="r-sh">Professional Summary</span>
    <p class="r-p">${esc(d.objective)}</p>
    ` : ''}

    ${d.eduDegree ? `
    <span class="r-sh">Education</span>
    <div class="r-edu-deg">${esc(d.eduDegree)}</div>
    <div class="r-edu-meta">${esc(d.eduCollege)}</div>
    <div class="r-edu-meta">${esc(d.eduYear)} &nbsp;|&nbsp; CGPA: ${esc(d.eduCGPA)}</div>
    ` : ''}

    ${d.projects.length ? `
    <span class="r-sh">Projects</span>
    ${d.projects.map(p=>`
      <table class="p-header"><tr>
        <td class="p-title">${esc(p.title)}</td>
        ${p.date ? `<td class="p-date">${esc(p.date)}</td>` : ''}
      </tr></table>
      <ul style="margin-bottom:8px;">${buls(p.desc)}</ul>
    `).join('')}
    ` : ''}
  </td>
</tr>
</table>
</body></html>`,
};

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 3 — EXECUTIVE CLEAN
   Minimal Harvard-style, single column, teal accent underlines.
═══════════════════════════════════════════════════════════════ */
const template3 = {
  id: 'executive', name: 'Executive Clean', accent: '#0f766e',
  tagline: 'Minimal Harvard-style. Teal accent lines, Calibri font — preferred by global recruiters.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"/><title>${esc(d.fullName)} – Resume</title>
<style>
  @page { size:A4 portrait; margin:15mm 16mm; }
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  body {
    font-family:'Calibri',Arial,sans-serif;
    font-size:11pt; color:#111; background:#fff;
    line-height:1.55; -webkit-print-color-adjust:exact; print-color-adjust:exact;
  }
  .name    { font-size:22pt; font-weight:700; color:#0f172a; letter-spacing:0.5px; }
  .contact { margin-top:3px; font-size:10pt; color:#475569; word-break:break-word; }
  .hdiv    { border-top:2.5px solid #0f766e; margin:7px 0; }
  .sh {
    font-size:11.5pt; font-weight:700; color:#0f766e;
    text-transform:uppercase; letter-spacing:1.5px;
    border-bottom:1.5px solid #0f766e; padding-bottom:3px;
    margin:14px 0 6px; display:block;
  }
  p   { font-size:11pt; text-align:justify; line-height:1.55; word-break:break-word; }
  .edu-table  { width:100%; border-collapse:collapse; }
  .edu-deg    { font-weight:700; font-size:11pt; }
  .edu-date   { font-size:10.5pt; color:#475569; text-align:right; white-space:nowrap; }
  .edu-sub    { font-size:10.5pt; color:#475569; word-break:break-word; }
  .chip {
    display:inline-block; background:#f1f5f9;
    border:1px solid #cbd5e1; border-radius:4px;
    padding:1px 8px; font-size:10pt; margin:2px 3px 2px 0;
    word-break:break-word;
  }
  .p-table  { width:100%; border-collapse:collapse; margin-bottom:3px; }
  .p-title  { font-weight:700; font-size:11pt; }
  .p-date   { font-size:10pt; color:#6b7280; text-align:right; white-space:nowrap; }
  ul   { margin-left:18px; }
  li   { font-size:11pt; margin:2px 0; line-height:1.55; word-break:break-word; }
</style>
</head>
<body>
  <div class="name">${esc(d.fullName||'YOUR NAME')}</div>
  <div class="contact">
    ${[d.email, d.phone, d.links].filter(Boolean).map(esc).join(' &nbsp;&bull;&nbsp; ')}
  </div>
  <div class="hdiv"></div>
  ${d.objective ? `<span class="sh">Professional Summary</span><p>${esc(d.objective)}</p>` : ''}
  ${d.eduDegree ? `
  <span class="sh">Education</span>
  <table class="edu-table">
    <tr>
      <td class="edu-deg">${esc(d.eduDegree)}</td>
      <td class="edu-date">${esc(d.eduYear)}</td>
    </tr>
    <tr><td class="edu-sub" colspan="2">${esc(d.eduCollege)} &nbsp;|&nbsp; CGPA: ${esc(d.eduCGPA)}</td></tr>
  </table>
  ` : ''}
  ${(d.funcSkills.length || d.profSkills.length) ? `
  <span class="sh">Technical Skills</span>
  ${d.funcSkills.length ? `<p style="margin-bottom:4px;"><strong>Functional Skills:</strong></p>
  <div style="margin-bottom:6px;">${d.funcSkills.map(s=>`<span class="chip">${s.label?`<strong>${esc(s.label)}:</strong> `:''}${esc(s.value)}</span>`).join('')}</div>` : ''}
  ${d.profSkills.length ? `<p style="margin-bottom:4px;"><strong>Professional Skills:</strong></p>
  <div>${d.profSkills.map(s=>`<span class="chip">${s.label?`<strong>${esc(s.label)}:</strong> `:''}${esc(s.value)}</span>`).join('')}</div>` : ''}
  ` : ''}
  ${d.projects.length ? `
  <span class="sh">Projects</span>
  ${d.projects.map(p=>`
    <table class="p-table"><tr>
      <td class="p-title">${esc(p.title)}</td>
      ${p.date ? `<td class="p-date">${esc(p.date)}</td>` : ''}
    </tr></table>
    <ul style="margin-bottom:8px;">${buls(p.desc)}</ul>
  `).join('')}
  ` : ''}
  ${d.certifications.length ? `<span class="sh">Certifications</span><ul>${liArr(d.certifications)}</ul>` : ''}
</body></html>`,
};

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 4 — MINIMALIST SCROLL
   No lines, clean vertical line on left border for focus.
═══════════════════════════════════════════════════════════════ */
const template4 = {
  id: 'minimal', name: 'Minimal Scroll', accent: '#4f46e5',
  tagline: 'Clean aesthetic with focused typography.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><style>
  @page { size:A4; margin:15mm; }
  body { font-family:"Helvetica Neue",Arial,sans-serif; line-height:1.4; color:#333; }
  .header { border-bottom:1px solid #eee; padding-bottom:10px; margin-bottom:15px; }
  .name { font-size:24pt; font-weight:bold; }
  .sh { font-size:12pt; font-weight:bold; color:#4f46e5; text-transform:uppercase; margin:15px 0 5px; }
  .entry { margin-bottom:10px; }
  .entry-title { font-weight:bold; }
  .entry-meta { color:#666; font-size:10pt; display:flex; justify-content:space-between; }
</style></head>
<body>
  <div class="header">
    <div class="name">${esc(d.fullName)}</div>
    <div>${esc(d.email)} | ${esc(d.phone)}</div>
  </div>
  ${d.objective ? `<div class="sh">Summary</div><p>${esc(d.objective)}</p>` : ''}
  ${d.eduDegree ? `<div class="sh">Education</div><div class="entry"><div class="entry-title">${esc(d.eduDegree)}</div><div>${esc(d.eduCollege)}</div><div>${esc(d.eduYear)} | CGPA: ${esc(d.eduCGPA)}</div></div>`:''}
  ${d.projects.length ? `<div class="sh">Projects</div>${d.projects.map(p=>`<div class="entry"><div class="entry-title">${esc(p.title)}</div><p>${esc(p.desc)}</p></div>`).join('')}` : ''}
</body></html>`,
};

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 5 — CREATIVE TIMELINE
   Dates on the far left.
═══════════════════════════════════════════════════════════════ */
const template5 = {
  id: 'timeline', name: 'Creative Timeline', accent: '#ea580c',
  tagline: 'Clear dated timeline for easy scanning.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><style>
  @page { size:A4; margin:15mm; }
  body { font-family:serif; line-height:1.5; }
  .name { font-size:22pt; text-align:center; font-style:italic; }
  .sh { border-left:4px solid #ea580c; padding-left:10px; font-weight:bold; margin-top:20px; }
  .row { display:flex; margin-top:10px; }
  .date-col { width:80px; font-size:9pt; color:#ea580c; font-weight:bold; shrink:0; }
  .content-col { flex:1; padding-left:15px; }
</style></head>
<body>
  <div class="name">${esc(d.fullName)}</div>
  <div style="text-align:center; font-size:9pt;">${esc(d.email)} • ${esc(d.phone)}</div>
  ${d.eduDegree ? `
    <div class="sh">Education</div>
    <div class="row"><div class="date-col">${esc(d.eduYear)}</div><div class="content-col"><strong>${esc(d.eduDegree)}</strong><br/>${esc(d.eduCollege)}</div></div>
  `:''}
</body></html>`,
};

/* ════════════════════════════════════════════════════════════════
   TEMPLATE 6 — ADVANCED LAYOUT
   Highly compact, two columns.
═══════════════════════════════════════════════════════════════ */
const template6 = {
  id: 'advanced', name: 'Advanced Layout', accent: '#111827',
  tagline: 'Deeply compact for seasoned professionals.',
  buildHTML: (d) => `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><style>
  @page { size:A4; margin:10mm; }
  body { font-family:sans-serif; font-size:9pt; line-height:1.2; }
  .header { background:#111827; color:#fff; padding:15px; text-align:center; }
  .name { font-size:18pt; font-weight:bold; }
  .cols { display:flex; gap:20px; margin-top:15px; }
  .left { flex:2; }
  .right { flex:1; background:#f9fafb; padding:10px; }
  .sh { font-weight:bold; border-bottom:1px solid #111827; margin-bottom:5px; }
</style></head>
<body>
  <div class="header">
    <div class="name">${esc(d.fullName)}</div>
    <div>${esc(d.email)} | ${esc(d.phone)}</div>
  </div>
  <div class="cols">
    <div class="left">
      <div class="sh">Experience & Projects</div>
      ${d.projects.map(p=>`<div><strong>${esc(p.title)}</strong><p>${esc(p.desc)}</p></div>`).join('')}
    </div>
    <div class="right">
      <div class="sh">Education</div>
      <div>${esc(d.eduDegree)}</div>
    </div>
  </div>
</body></html>`,
};

const TEMPLATES = [template1, template2, template3, template4, template5, template6];

/* ════════════════════════════════════════════════════════════════
   PRINT FUNCTION — opens isolated window so React dark UI is
   never captured. Only the resume HTML prints.
═══════════════════════════════════════════════════════════════ */
function printResume(tmpl, d) {
  const html = tmpl.buildHTML(d);
  const win  = window.open('', '_blank', 'width=900,height=800');
  win.document.write(html);
  win.document.close();
  win.onload = () => { win.focus(); setTimeout(() => win.print(), 300); };
}

/* ════════════════════════════════════════════════════════════════
   TEMPLATE GALLERY CARDS with mini previews
═══════════════════════════════════════════════════════════════ */
function TemplateCard({ tmpl, selected, onSelect }) {
  const previews = {
    classic: (
      <div style={{ fontFamily:"'Times New Roman',serif", padding:'14px', background:'#fff', border:'1.5px solid #000', height:'100%' }}>
        <div style={{ textAlign:'center', fontWeight:'bold', fontSize:'11pt', textTransform:'uppercase' }}>SURYA G</div>
        <div style={{ textAlign:'center', fontSize:'7pt', color:'#555', margin:'2px 0' }}>| Email: student@college.edu | Phone: +91 9876543210 |</div>
        <hr style={{ borderTop:'1px solid #000', margin:'3px 0' }}/>
        <div style={{ fontWeight:'bold', textDecoration:'underline', fontSize:'8pt', margin:'4px 0 2px' }}>Objective:</div>
        <div style={{ fontSize:'7pt', textAlign:'justify', lineHeight:1.4 }}>Motivated CS student pursuing AI & Data Science with strong programming skills and passion for innovation.</div>
        <div style={{ fontWeight:'bold', textDecoration:'underline', fontSize:'8pt', margin:'4px 0 2px' }}>Education:</div>
        <div style={{ fontSize:'7pt' }}><strong>B.Sc. Computer Science (Data Science)</strong> | State University<br/>[ 2024–2027 ] | [CGPA: 7.8]</div>
        <div style={{ fontWeight:'bold', textDecoration:'underline', fontSize:'8pt', margin:'4px 0 2px' }}>Key Skills:</div>
        <table style={{ width:'100%', fontSize:'7pt', borderCollapse:'collapse' }}><tbody><tr>
          <td style={{ verticalAlign:'top', width:'50%', paddingRight:'4px' }}><u><strong>Functional:</strong></u><br/>• Python, Java, C<br/>• VS Code, GitHub</td>
          <td style={{ verticalAlign:'top' }}><u><strong>Professional:</strong></u><br/>• Problem-Solving<br/>• Communication</td>
        </tr></tbody></table>
        <div style={{ fontWeight:'bold', textDecoration:'underline', fontSize:'8pt', margin:'4px 0 2px' }}>Projects:</div>
        <div style={{ fontSize:'7pt' }}><strong>AWS Website</strong> | Sep 2025<br/>Hosted a static website using AWS S3 with public access policies.</div>
        <div style={{ fontWeight:'bold', textDecoration:'underline', fontSize:'8pt', margin:'4px 0 2px' }}>Certifications:</div>
        <div style={{ fontSize:'7pt' }}>• Intro to Git & GitHub by Google (Coursera)</div>
      </div>
    ),
    modern: (
      <div style={{ fontFamily:'Arial,sans-serif', height:'100%', display:'flex' }}>
        <div style={{ background:'#1e293b', width:'38%', padding:'12px 10px', color:'#fff' }}>
          <div style={{ fontWeight:'bold', fontSize:'10pt', lineHeight:1.2 }}>SWATHI KRISHNA</div>
          <div style={{ fontSize:'6.5pt', color:'#94a3b8', margin:'2px 0 8px' }}>Aspiring Professional</div>
          <div style={{ fontSize:'6.5pt', fontWeight:'bold', textTransform:'uppercase', color:'#7c3aed', borderBottom:'1px solid #334155', paddingBottom:'2px', marginBottom:'4px' }}>Contact</div>
          <div style={{ fontSize:'6.5pt', color:'#cbd5e1', marginBottom:'2px' }}>▸ student@college.edu</div>
          <div style={{ fontSize:'6.5pt', color:'#cbd5e1', marginBottom:'2px' }}>▸ +91 9876543210</div>
          <div style={{ fontSize:'6.5pt', fontWeight:'bold', textTransform:'uppercase', color:'#7c3aed', borderBottom:'1px solid #334155', paddingBottom:'2px', margin:'6px 0 4px' }}>Functional Skills</div>
          <div style={{ fontSize:'6.5pt', color:'#cbd5e1', marginBottom:'2px' }}>▸ <strong style={{ color:'#fff' }}>Languages:</strong> Python, React</div>
          <div style={{ fontSize:'6.5pt', color:'#cbd5e1', marginBottom:'2px' }}>▸ <strong style={{ color:'#fff' }}>Tools:</strong> VS Code, GitHub</div>
          <div style={{ fontSize:'6.5pt', fontWeight:'bold', textTransform:'uppercase', color:'#7c3aed', borderBottom:'1px solid #334155', paddingBottom:'2px', margin:'6px 0 4px' }}>Certifications</div>
          <div style={{ fontSize:'6.5pt', color:'#cbd5e1', marginBottom:'2px' }}>▸ AWS Cloud Practitioner</div>
        </div>
        <div style={{ flex:1, padding:'12px 10px', background:'#fff' }}>
          <div style={{ fontWeight:'bold', fontSize:'8pt', textTransform:'uppercase', letterSpacing:'1px', color:'#7c3aed', borderBottom:'2px solid #7c3aed', paddingBottom:'2px', marginBottom:'4px' }}>Professional Summary</div>
          <div style={{ fontSize:'7pt', textAlign:'justify', lineHeight:1.4, marginBottom:'8px' }}>Motivated student pursuing AI & Data Science with passion for scalable solutions and real-world problem solving.</div>
          <div style={{ fontWeight:'bold', fontSize:'8pt', textTransform:'uppercase', letterSpacing:'1px', color:'#7c3aed', borderBottom:'2px solid #7c3aed', paddingBottom:'2px', marginBottom:'4px' }}>Education</div>
          <div style={{ fontSize:'7pt' }}><strong>B.Sc. Computer Science</strong><br/>State University<br/>2024–2027 | CGPA: 8.95</div>
          <div style={{ fontWeight:'bold', fontSize:'8pt', textTransform:'uppercase', letterSpacing:'1px', color:'#7c3aed', borderBottom:'2px solid #7c3aed', paddingBottom:'2px', margin:'6px 0 4px' }}>Projects</div>
          <div style={{ fontSize:'7pt' }}><strong>AWS Website</strong> | Sep 2025</div>
          <div style={{ fontSize:'7pt' }}>• Hosted static site on AWS S3</div>
          <div style={{ fontSize:'7pt', marginTop:'4px' }}><strong>E-Commerce Platform</strong> | Oct 2025</div>
          <div style={{ fontSize:'7pt' }}>• Built with HTML/CSS, JS, MySQL</div>
        </div>
      </div>
    ),
    executive: (
      <div style={{ fontFamily:"Calibri,Arial,sans-serif", padding:'14px', background:'#fff', height:'100%' }}>
        <div style={{ fontWeight:'700', fontSize:'13pt', color:'#0f172a' }}>SWATHI KRISHNA</div>
        <div style={{ fontSize:'7pt', color:'#475569', marginTop:'2px' }}>student@college.edu  •  +91 9876543210  •  linkedin.com/in/student</div>
        <div style={{ borderTop:'2.5px solid #0f766e', margin:'4px 0 6px' }}/>
        <div style={{ fontSize:'7.5pt', fontWeight:'700', textTransform:'uppercase', letterSpacing:'1.5px', color:'#0f766e', borderBottom:'1.5px solid #0f766e', paddingBottom:'2px', marginBottom:'3px' }}>Professional Summary</div>
        <div style={{ fontSize:'7pt', textAlign:'justify', lineHeight:1.4, marginBottom:'6px' }}>Motivated AI & Data Science student with expertise in ML, Python, and scalable web solutions. Passionate about solving real-world problems.</div>
        <div style={{ fontSize:'7.5pt', fontWeight:'700', textTransform:'uppercase', letterSpacing:'1.5px', color:'#0f766e', borderBottom:'1.5px solid #0f766e', paddingBottom:'2px', marginBottom:'3px' }}>Education</div>
        <div style={{ fontSize:'7pt', marginBottom:'6px' }}><strong>B.Sc. Computer Science</strong> &nbsp;|&nbsp; 2024–2027<br/>State University | CGPA: 8.95</div>
        <div style={{ fontSize:'7.5pt', fontWeight:'700', textTransform:'uppercase', letterSpacing:'1.5px', color:'#0f766e', borderBottom:'1.5px solid #0f766e', paddingBottom:'2px', marginBottom:'3px' }}>Technical Skills</div>
        <div style={{ marginBottom:'6px' }}>
          {['Python','React','AWS','FastAPI','ML'].map(s=><span key={s} style={{ display:'inline-block', background:'#f1f5f9', border:'1px solid #cbd5e1', borderRadius:'3px', padding:'0 5px', fontSize:'6.5pt', margin:'1px 2px 1px 0' }}>{s}</span>)}
        </div>
        <div style={{ fontSize:'7.5pt', fontWeight:'700', textTransform:'uppercase', letterSpacing:'1.5px', color:'#0f766e', borderBottom:'1.5px solid #0f766e', paddingBottom:'2px', marginBottom:'3px' }}>Projects</div>
        <div style={{ fontSize:'7pt' }}><strong>AWS Website</strong> | Sep 2025<br/>• Hosted static site using AWS S3 with public policies</div>
        <div style={{ fontSize:'7pt', marginTop:'4px' }}><strong>E-Commerce Platform</strong> | Oct 2025<br/>• Built premium platform using HTML, JS, MySQL</div>
      </div>
    ),
    minimal: (
      <div style={{ fontFamily:'Arial,sans-serif', padding:'15px', background:'#fff', height:'100%', borderLeft:'6px solid #4f46e5' }}>
        <div style={{ fontSize:'14pt', fontWeight:'bold' }}>SWATHI KRISHNA</div>
        <div style={{ fontSize:'6.5pt', color:'#666' }}>student@college.edu | +91 9876543210</div>
        <div style={{ fontSize:'8pt', color:'#4f46e5', fontWeight:'bold', marginTop:'12px', textTransform:'uppercase' }}>Summary</div>
        <div style={{ fontSize:'7pt', marginTop:'4px' }}>Ambitious developer focused on building clean, high-performance web applications.</div>
        <div style={{ fontSize:'8pt', color:'#4f46e5', fontWeight:'bold', marginTop:'12px', textTransform:'uppercase' }}>Education</div>
        <div style={{ fontSize:'7pt', fontWeight:'bold' }}>B.Sc. Computer Science</div>
        <div style={{ fontSize:'6.5pt' }}>State University | 2027</div>
      </div>
    ),
    timeline: (
      <div style={{ fontFamily:'Georgia,serif', padding:'15px', background:'#fff', height:'100%' }}>
        <div style={{ fontSize:'13pt', fontWeight:'bold', textAlign:'center', color:'#ea580c' }}>SWATHI KRISHNA</div>
        <div style={{ height:'1px', background:'#eee', margin:'8px 0' }} />
        <div style={{ display:'flex', marginTop:'10px' }}>
          <div style={{ width:'40px', fontSize:'6pt', color:'#ea580c', fontWeight:'bold' }}>2027</div>
          <div style={{ flex:1, paddingLeft:'10px', borderLeft:'1px solid #ddd' }}>
            <div style={{ fontSize:'7.5pt', fontWeight:'bold' }}>B.Sc. Computer Science</div>
            <div style={{ fontSize:'6.5pt', color:'#666' }}>State University</div>
          </div>
        </div>
      </div>
    ),
    advanced: (
      <div style={{ fontFamily:'sans-serif', background:'#fff', height:'100%' }}>
        <div style={{ background:'#111827', color:'#fff', padding:'10px', textAlign:'center' }}>
          <div style={{ fontSize:'10pt', fontWeight:'bold' }}>SWATHI KRISHNA</div>
        </div>
        <div style={{ display:'flex', gap:'10px', padding:'10px' }}>
          <div style={{ flex:2 }}>
            <div style={{ fontSize:'7pt', fontWeight:'bold', borderBottom:'1px solid #111827' }}>PROJECTS</div>
            <div style={{ fontSize:'6.5pt', marginTop:'5px' }}><strong>AWS Hosting</strong><br/>Built scalable S3 backend.</div>
          </div>
          <div style={{ flex:1, background:'#f3f4f6', padding:'5px' }}>
            <div style={{ fontSize:'7pt', fontWeight:'bold' }}>SKILLS</div>
            <div style={{ fontSize:'6pt' }}>Python, React, SQL</div>
          </div>
        </div>
      </div>
    ),
  };
  return (
    <button onClick={() => onSelect(tmpl)} className={`relative text-left rounded-3xl border-2 transition-all hover:scale-[1.02] overflow-hidden ${selected ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-800 bg-slate-900 hover:border-slate-600'}`}>
      {selected && <div className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg"><CheckCircle size={16} className="text-white"/></div>}
      <div className="rounded-t-2xl overflow-hidden border-b border-slate-700 bg-white" style={{ height:'200px' }}>
        <div style={{ transform:'scale(0.48)', transformOrigin:'top left', width:'208%', height:'208%', pointerEvents:'none' }}>
          {previews[tmpl.id]}
        </div>
      </div>
      <div className="p-4 bg-slate-900">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full shrink-0" style={{ background: tmpl.accent }}/>
          <span className="font-bold text-white">{tmpl.name}</span>
        </div>
        <p className="text-slate-400 text-xs leading-relaxed">{tmpl.tagline}</p>
      </div>
    </button>
  );
}

/* ════════════════════════════════════════════════════════════════
   COMPACT LIVE PREVIEW (right panel, screen only)
   Uses an <iframe srcdoc> so the HTML template renders exactly
   as the PDF would — no React styling leaking in.
═══════════════════════════════════════════════════════════════ */
function LivePreviewIframe({ tmpl, d }) {
  const html = tmpl.buildHTML(d);
  return (
    <div className="bg-slate-700 rounded-3xl p-3 overflow-hidden flex justify-center items-start" style={{ maxHeight:'82vh' }}>
      <iframe
        title="Resume Preview"
        srcDoc={html}
        style={{
          width: '595px',
          height: '842px',
          border: 'none',
          background: '#fff',
          transform: 'scale(0.72)',
          transformOrigin: 'top center',
          marginBottom: '-236px',
        }}
      />
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════
   INITIAL DATA
═══════════════════════════════════════════════════════════════ */
const emptyData = (email) => ({
  fullName: '', email: email||'', phone: '', links: '',
  objective: '', eduDegree: '', eduCollege: '', eduYear: '', eduCGPA: '',
  funcSkills: [
    { label:'Programming Languages', value:'' },
    { label:'Developer Tools', value:'' },
    { label:'Technologies/Frameworks', value:'' },
  ],
  profSkills: [
    { label:'Problem-Solving', value:'' },
    { label:'Adaptability', value:'' },
    { label:'Communication', value:'' },
  ],
  projects: [], certifications: [], workshops: [], achievements: [],
});

/* ════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function ResumeBuilder() {
  const { user } = useAuth();
  const [step, setStep]     = useState('landing');
  const [selectedTmpl, setSelectedTmpl] = useState(TEMPLATES[0]);
  const [file, setFile]     = useState(null);
  const [analyzing, setAna] = useState(false);
  const [analysis, setAna2] = useState(null);
  const [error, setError]   = useState('');
  const [d, setD]           = useState(emptyData(user?.email));

  const upd      = (k,v)         => setD(p=>({...p,[k]:v}));
  const updSkill = (arr,i,f,v)   => setD(p=>{ const c=[...p[arr]]; c[i]={...c[i],[f]:v}; return {...p,[arr]:c}; });
  const addSkill = (arr)         => setD(p=>({...p,[arr]:[...p[arr],{label:'',value:''}]}));
  const remSkill = (arr,i)       => setD(p=>({...p,[arr]:p[arr].filter((_,j)=>j!==i)}));

  const [np, setNp] = useState({ title:'', date:'', desc:'' });
  const addProject = () => { if (!np.title.trim()) return; setD(p=>({...p,projects:[...p.projects,{...np}]})); setNp({title:'',date:'',desc:''}); };
  const remProject = (i) => setD(p=>({...p,projects:p.projects.filter((_,j)=>j!==i)}));

  const [nc,setNc]=useState(''); const [nw,setNw]=useState(''); const [na,setNa]=useState('');
  const addItem = (arr,v,set) => { if (!v.trim()) return; setD(p=>({...p,[arr]:[...p[arr],v.trim()]})); set(''); };
  const remItem = (arr,i)     => setD(p=>({...p,[arr]:p[arr].filter((_,j)=>j!==i)}));

  const handleUpload = async () => {
    if (!file) return; setAna(true); setError('');
    const form = new FormData(); form.append('file', file);
    try { 
      const r = await axios.post('/resume/upload', form, { headers:{'Content-Type':'multipart/form-data'} }); 
      setAna2(r.data.analysis); 
      
      // Auto-fill the form with extracted data if available
      if (r.data.analysis.extracted_data) {
        const ext = r.data.analysis.extracted_data;
        setD(prev => ({
          ...prev,
          fullName: ext.fullName || prev.fullName,
          email: ext.email || prev.email,
          phone: ext.phone || prev.phone,
          eduDegree: ext.eduDegree || prev.eduDegree,
          eduCollege: ext.eduCollege || prev.eduCollege,
          objective: ext.objective || prev.objective,
          projects: ext.projects && ext.projects.length ? ext.projects : prev.projects,
          funcSkills: ext.funcSkills && ext.funcSkills.length ? ext.funcSkills : prev.funcSkills
        }));
      }
      
      setStep('analysis'); 
    }
    catch (err) { 
      setError('Failed to analyze. Please try again or use a different file format (PDF/DOCX).'); 
      console.error(err);
    }
    finally { setAna(false); }
  };

  /* FIELD STYLES */
  const inp = "w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all";
  const ta  = (h) => `${inp} resize-none ${h}`;
  const SH  = ({children}) => <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 border-b border-slate-800 pb-2">{children}</h2>;

  /* ── LANDING ── */
  if (step === 'landing') return (
    <div className="max-w-2xl mx-auto text-center mt-10 space-y-8 animate-in zoom-in-95 duration-500">
      <div className="w-20 h-20 bg-indigo-500/20 text-indigo-400 rounded-3xl mx-auto flex items-center justify-center border border-indigo-500/30"><FileText size={40}/></div>
      <div>
        <h1 className="text-3xl font-bold mb-3">ATS Resume Builder</h1>
        <p className="text-slate-400">Choose a professional template, fill in your details, and download a perfect ATS PDF.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={()=>setStep('gallery')} className="group bg-slate-900 border border-slate-800 hover:border-indigo-500/60 p-8 rounded-3xl transition-all h-48 flex flex-col items-center justify-center gap-4">
          <LayoutTemplate size={32} className="text-indigo-400 group-hover:scale-110 transition-transform"/>
          <span className="text-lg font-semibold">Choose Template & Build</span>
          <span className="text-xs text-slate-500">6 professional templates</span>
        </button>
        <button onClick={()=>setStep('upload')} className="group bg-slate-900 border border-slate-800 hover:border-emerald-500/60 p-8 rounded-3xl transition-all h-48 flex flex-col items-center justify-center gap-4">
          <FileUp size={32} className="text-emerald-400 group-hover:scale-110 transition-transform"/>
          <span className="text-lg font-semibold">Audit My Existing Resume</span>
          <span className="text-xs text-slate-500">Get ATS score + rebuild</span>
        </button>
      </div>
    </div>
  );

  /* ── TEMPLATE GALLERY ── */
  if (step === 'gallery') return (
    <div className="max-w-5xl mx-auto animate-in fade-in duration-500 pb-16">
      <div className="mb-8">
        <button onClick={()=>setStep('landing')} className="text-slate-400 hover:text-white text-sm mb-4 flex items-center gap-1">← Back</button>
        <h1 className="text-3xl font-black text-white">Pick Your Template</h1>
        <p className="text-slate-400 mt-1 text-sm">All 6 are fully ATS-compliant. The preview shows exactly how your PDF will look.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {TEMPLATES.map(t=><TemplateCard key={t.id} tmpl={t} selected={selectedTmpl.id===t.id} onSelect={setSelectedTmpl}/>)}
      </div>
      <div className="mt-8 flex justify-center">
        <button onClick={()=>setStep('form')} className="px-8 py-4 bg-indigo-500 hover:bg-indigo-600 rounded-2xl text-white font-bold text-lg flex items-center gap-3 shadow-lg shadow-indigo-500/30 transition-all hover:scale-105">
          Continue with "{selectedTmpl.name}" <ChevronRight size={22}/>
        </button>
      </div>
    </div>
  );

  /* ── FORM + LIVE PREVIEW ── */
  if (step === 'form') return (
    <div className="max-w-[1800px] mx-auto animate-in fade-in duration-500 pb-16">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-3">
        <div>
          <button onClick={()=>setStep('gallery')} className="text-slate-400 hover:text-white text-sm mb-1 flex items-center gap-1">← Change Template</button>
          <h1 className="text-3xl font-black text-white">Fill Your Details</h1>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-3 h-3 rounded-full" style={{ background: selectedTmpl.accent }}/>
            <span className="text-slate-400 text-sm">Using: <strong className="text-white">{selectedTmpl.name}</strong></span>
          </div>
        </div>
        <button
          onClick={()=>printResume(selectedTmpl, d)}
          className="px-6 py-3 rounded-2xl text-white font-bold flex items-center gap-2 shadow-lg transition-all hover:scale-105 hover:opacity-90"
          style={{ background: selectedTmpl.accent }}>
          <Printer size={20}/> Download Resume PDF
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">

        {/* ── FORM PANEL ── */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-7 overflow-y-auto" style={{ maxHeight:'82vh' }}>

          <section><SH>Contact Information</SH>
            <div className="grid grid-cols-2 gap-3">
              {[['Full Name','fullName'],['Email','email'],['Phone Number','phone'],['LinkedIn / GitHub links','links']].map(([ph,k])=>(
                <input key={k} className={inp} placeholder={ph} value={d[k]} onChange={e=>upd(k,e.target.value)}/>
              ))}
            </div>
          </section>

          <section><SH>Objective / Professional Summary</SH>
            <textarea className={ta('h-28')} placeholder="Write 2–3 clear sentences about your career goal, strengths, and what value you bring..." value={d.objective} onChange={e=>upd('objective',e.target.value)}/>
          </section>

          <section><SH>Education</SH>
            <div className="space-y-3">
              <input className={inp} placeholder="Degree Name (e.g. Bachelor of Science in Computer Science (Data Science))" value={d.eduDegree} onChange={e=>upd('eduDegree',e.target.value)}/>
              <input className={inp} placeholder="College / University Name" value={d.eduCollege} onChange={e=>upd('eduCollege',e.target.value)}/>
              <div className="grid grid-cols-2 gap-3">
                <input className={inp} placeholder="Year (e.g. 2024 – 2027)" value={d.eduYear} onChange={e=>upd('eduYear',e.target.value)}/>
                <input className={inp} placeholder="CGPA (e.g. 8.95)" value={d.eduCGPA} onChange={e=>upd('eduCGPA',e.target.value)}/>
              </div>
            </div>
          </section>

          <section><SH>Functional Skills</SH>
            <div className="space-y-2">
              {d.funcSkills.map((s,i)=>(
                <div key={i} className="flex gap-2 items-center">
                  <input className={`${inp} w-44 shrink-0`} placeholder="Category (e.g. Programming Languages)" value={s.label} onChange={e=>updSkill('funcSkills',i,'label',e.target.value)}/>
                  <input className={`${inp} flex-1`} placeholder="Value (e.g. Python, Java, C, HTML/CSS)" value={s.value} onChange={e=>updSkill('funcSkills',i,'value',e.target.value)}/>
                  <button onClick={()=>remSkill('funcSkills',i)} className="text-red-400 hover:text-red-300 shrink-0"><Trash2 size={16}/></button>
                </div>
              ))}
              <button onClick={()=>addSkill('funcSkills')} className="text-indigo-400 text-sm flex items-center gap-1 hover:text-indigo-300 mt-1"><Plus size={14}/>Add Functional Skill</button>
            </div>
          </section>

          <section><SH>Professional Skills</SH>
            <div className="space-y-2">
              {d.profSkills.map((s,i)=>(
                <div key={i} className="flex gap-2 items-center">
                  <input className={`${inp} w-44 shrink-0`} placeholder="Skill name (e.g. Problem-Solving)" value={s.label} onChange={e=>updSkill('profSkills',i,'label',e.target.value)}/>
                  <input className={`${inp} flex-1`} placeholder="Description (e.g. Strong analytical approach to resolving issues)" value={s.value} onChange={e=>updSkill('profSkills',i,'value',e.target.value)}/>
                  <button onClick={()=>remSkill('profSkills',i)} className="text-red-400 hover:text-red-300 shrink-0"><Trash2 size={16}/></button>
                </div>
              ))}
              <button onClick={()=>addSkill('profSkills')} className="text-indigo-400 text-sm flex items-center gap-1 hover:text-indigo-300 mt-1"><Plus size={14}/>Add Professional Skill</button>
            </div>
          </section>

          <section><SH>Projects</SH>
            <div className="space-y-3 mb-4">
              {d.projects.map((p,i)=>(
                <div key={i} className="bg-slate-950 rounded-xl p-3 border border-slate-800 relative">
                  <button onClick={()=>remProject(i)} className="absolute top-3 right-3 text-red-400"><Trash2 size={15}/></button>
                  <div className="font-bold text-white text-sm">{p.title} {p.date&&<span className="font-normal text-slate-400 text-xs">| {p.date}</span>}</div>
                  <p className="text-slate-400 text-xs mt-1 whitespace-pre-line">{p.desc}</p>
                </div>
              ))}
            </div>
            <div className="bg-slate-800/50 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Add New Project</p>
              <div className="grid grid-cols-2 gap-3">
                <input className={inp} placeholder="Project Title" value={np.title} onChange={e=>setNp({...np,title:e.target.value})}/>
                <input className={inp} placeholder="Month & Year (e.g. October 2025)" value={np.date} onChange={e=>setNp({...np,date:e.target.value})}/>
              </div>
              <textarea className={ta('h-24')} placeholder="- Describe what you built and the impact&#10;- Use - for each bullet point&#10;- Include technologies used" value={np.desc} onChange={e=>setNp({...np,desc:e.target.value})}/>
              <button onClick={addProject} className="w-full bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white font-bold py-2 text-sm flex justify-center items-center gap-2"><Plus size={15}/>Add Project</button>
            </div>
          </section>

          {[
            { label:'Certifications', arr:'certifications', val:nc, set:setNc, ph:'e.g. Introduction to Git by Google (Coursera)' },
            { label:'Workshops Attended', arr:'workshops', val:nw, set:setNw, ph:'e.g. ML Bootcamp by NPTEL 2024' },
            { label:'Other Achievements', arr:'achievements', val:na, set:setNa, ph:'e.g. 1st Place – National Hackathon 2024' },
          ].map(({label,arr,val,set,ph})=>(
            <section key={arr}><SH>{label}</SH>
              <div className="space-y-2 mb-3">
                {d[arr].map((v,i)=>(
                  <div key={i} className="flex justify-between items-center bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm">
                    <span className="text-slate-300">{v}</span>
                    <button onClick={()=>remItem(arr,i)} className="text-red-400 hover:text-red-300 ml-2 shrink-0"><Trash2 size={15}/></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input className={`${inp} flex-1`} placeholder={ph} value={val} onChange={e=>set(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addItem(arr,val,set)}/>
                <button onClick={()=>addItem(arr,val,set)} className="bg-slate-700 hover:bg-slate-600 px-4 rounded-xl text-white text-sm font-bold flex items-center gap-1"><Plus size={15}/>Add</button>
              </div>
            </section>
          ))}
        </div>

        {/* ── LIVE PREVIEW using iframe ── */}
        <LivePreviewIframe tmpl={selectedTmpl} d={d} />
      </div>
    </div>
  );

  /* ── UPLOAD ── */
  if (step === 'upload') return (
    <div className="max-w-2xl mx-auto mt-8 animate-in fade-in duration-300">
      <button onClick={()=>setStep('landing')} className="text-slate-400 hover:text-white mb-6 text-sm flex items-center gap-1">← Back</button>
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8">
        <h2 className="text-2xl font-bold mb-2">Upload Your Old Resume</h2>
        <p className="text-slate-400 mb-8 text-sm">We'll score it for ATS compliance and let you rebuild it in a professional template.</p>
        {error&&<div className="mb-4 bg-red-500/10 text-red-400 px-4 py-3 rounded-xl border border-red-500/30 text-sm">{error}</div>}
        <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-12 text-center transition-colors mb-6">
          <input type="file" accept=".pdf,.docx" className="hidden" id="resume-upload" onChange={e=>setFile(e.target.files[0])}/>
          <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center gap-4">
            <Upload size={40} className="text-slate-400"/>
            <span className="text-lg font-medium text-slate-300">{file?file.name:'Drop PDF or DOCX here'}</span>
            <span className="text-sm text-slate-500">Max 5MB</span>
          </label>
        </div>
        <button disabled={!file||analyzing} onClick={handleUpload} className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white font-bold py-4 rounded-xl flex justify-center">
          {analyzing?'Auditing your resume...':'Initiate AI Audit'}
        </button>
      </div>
    </div>
  );

  /* ── ANALYSIS ── */
  if (step === 'analysis' && analysis) return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500 pb-16">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-full h-2 ${analysis.ats_score>70?'bg-emerald-500':'bg-amber-500'}`}/>
        <h2 className="text-3xl font-bold mb-2">Resume Intelligence Report</h2>
        <p className="text-slate-400">Addressing these issues will significantly improve your visibility to recruiters.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800 text-center">
            <div className="text-sm font-medium text-slate-400 mb-2">ATS Score</div>
            <div className={`text-6xl font-black ${analysis.ats_score>70?'text-emerald-400':'text-amber-400'}`}>{analysis.ats_score}</div>
            <div className="text-sm text-slate-500 mt-2">out of 100</div>
          </div>
          <div className="md:col-span-2 bg-slate-950 rounded-2xl p-6 border border-slate-800">
            <h3 className="font-semibold mb-3 flex items-center gap-2"><AlertTriangle className="text-amber-500" size={20}/>Critical Issues</h3>
            <ul className="space-y-2">
              {analysis.suggestions.map((s,i)=><li key={i} className="flex items-start gap-2 text-slate-300 text-sm"><span className="text-amber-500 mt-1">•</span>{s}</li>)}
            </ul>
          </div>
        </div>
        <div className="mt-6 p-6 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl">
          <h3 className="font-bold text-indigo-400 mb-3 flex items-center gap-2"><LayoutTemplate size={20}/>Rebuild in a professional ATS template</h3>
          <p className="text-sm text-indigo-200/80 mb-4">Choose from 6 perfectly formatted templates. Guaranteed perfect alignment, full-page coverage, and proper bullet structure.</p>
          <button onClick={()=>setStep('gallery')} className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white font-bold shadow-lg shadow-indigo-500/20">
            Choose Template &amp; Rebuild →
          </button>
        </div>
      </div>
    </div>
  );

  return null;
}
