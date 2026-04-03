import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import {
  Award, Code, CheckCircle, Plus, Upload, X,
  FileImage, ExternalLink, Trash2, Star, ZapIcon, AlertCircle
} from 'lucide-react';

/* ── Score badge ── */
function ScoreBadge({ score, max = 100 }) {
  const color = score > 75 ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
              : score > 45 ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
              :              'text-red-400 bg-red-500/10 border-red-500/30';
  return (
    <span className={`text-xs font-bold px-2 py-1 rounded-lg border ${color}`}>
      {score}/{max}
    </span>
  );
}

/* ── Certificate Upload Drop Zone ── */
function CertUploadZone({ onFileSelect, file }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) onFileSelect(f);
  };

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current.click()}
      className={`relative border-2 border-dashed rounded-2xl p-6 cursor-pointer transition-all flex flex-col items-center justify-center text-center min-h-[160px]
        ${dragging
          ? 'border-emerald-500 bg-emerald-500/10 scale-[1.01]'
          : file
          ? 'border-emerald-600 bg-emerald-500/5'
          : 'border-slate-700 bg-slate-950 hover:border-slate-500 hover:bg-slate-900'}`}>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept=".jpg,.jpeg,.png,.pdf,.webp"
        onChange={e => e.target.files[0] && onFileSelect(e.target.files[0])}
      />
      {file ? (
        <>
          {file.type.startsWith('image/') ? (
            <img src={URL.createObjectURL(file)} alt="preview" className="max-h-24 rounded-xl object-contain mb-3 shadow-lg" />
          ) : (
            <div className="w-16 h-20 bg-slate-800 rounded-xl flex items-center justify-center mb-3 border border-slate-700">
              <FileImage size={28} className="text-emerald-400" />
            </div>
          )}
          <div className="text-sm font-semibold text-emerald-400">{file.name}</div>
          <div className="text-xs text-slate-500 mt-1">{(file.size / 1024).toFixed(1)} KB — click to replace</div>
        </>
      ) : (
        <>
          <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-3 border border-slate-700 group-hover:border-slate-600">
            <Upload size={26} className="text-slate-400" />
          </div>
          <p className="text-slate-300 font-semibold text-sm">Drop your certificate here</p>
          <p className="text-slate-500 text-xs mt-1">or click to browse</p>
          <p className="text-slate-600 text-xs mt-2">JPG · PNG · PDF · WEBP · Max 5MB</p>
        </>
      )}
    </div>
  );
}

/* ── Certificate Card ── */
function CertCard({ cert, onView }) {
  const isPDF = cert.file_path?.endsWith('.pdf');
  return (
    <div className="group bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden hover:border-emerald-500/30 transition-all">
      {/* Thumbnail */}
      {cert.file_path ? (
        isPDF ? (
          <div className="h-36 bg-slate-900 flex items-center justify-center border-b border-slate-800">
            <div className="text-center">
              <FileImage size={32} className="text-emerald-400 mx-auto mb-2" />
              <span className="text-xs text-slate-400">PDF Certificate</span>
            </div>
          </div>
        ) : (
          <div className="h-36 bg-slate-900 overflow-hidden border-b border-slate-800 relative">
            <img
              src={cert.file_path}
              alt={cert.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
        )
      ) : (
        <div className="h-36 bg-gradient-to-br from-emerald-900/30 to-slate-900 border-b border-slate-800 flex items-center justify-center">
          <Award size={36} className="text-emerald-500/60" />
        </div>
      )}

      {/* Info */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-sm leading-tight flex-1 pr-2">{cert.title}</h3>
          <ScoreBadge score={cert.relevance_score} />
        </div>
        <div className="text-xs text-slate-400 mb-3">{cert.issuer}</div>
        {cert.file_path && (
          <button
            onClick={() => window.open(cert.file_path, '_blank')}
            className="w-full py-1.5 text-xs flex items-center justify-center gap-1.5 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/20 transition-all font-semibold">
            <ExternalLink size={13}/> View Certificate
          </button>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
export default function Portfolio() {
  const [data, setData]           = useState({ projects: [], certificates: [] });
  const [loading, setLoading]     = useState(true);

  // Project modal
  const [showProjModal, setShowProjModal] = useState(false);
  const [projForm, setProjForm]   = useState({ title: '', description: '', tech_stack: '' });
  const [projResult, setProjResult] = useState(null);
  const [projLoading, setProjLoading] = useState(false);

  // Certificate upload modal
  const [showCertModal, setShowCertModal] = useState(false);
  const [certMeta, setCertMeta]   = useState({ title: '', issuer: '' });
  const [certFile, setCertFile]   = useState(null);
  const [certResult, setCertResult] = useState(null);
  const [certLoading, setCertLoading] = useState(false);
  const [certError, setCertError] = useState('');

  useEffect(() => { fetchPortfolio(); }, []);

  const fetchPortfolio = async () => {
    try { const r = await axios.get('/portfolio'); setData(r.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleProjSubmit = async (e) => {
    e.preventDefault(); setProjLoading(true);
    try {
      const r = await axios.post('/portfolio/projects', projForm);
      setProjResult(r.data.analysis); fetchPortfolio();
    } catch (e) { console.error(e); }
    finally { setProjLoading(false); }
  };

  const handleCertUpload = async (e) => {
    e.preventDefault(); setCertError('');
    if (!certFile) { setCertError('Please select a certificate file.'); return; }
    if (certFile.size > 5 * 1024 * 1024) { setCertError('File exceeds 5MB limit.'); return; }
    setCertLoading(true);
    const form = new FormData();
    form.append('title', certMeta.title);
    form.append('issuer', certMeta.issuer);
    form.append('file', certFile);
    try {
      const r = await axios.post('/portfolio/certificates/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCertResult(r.data.analysis); fetchPortfolio();
    } catch (err) {
      setCertError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally { setCertLoading(false); }
  };

  const closeCertModal = () => {
    setShowCertModal(false); setCertFile(null);
    setCertMeta({ title: '', issuer: '' });
    setCertResult(null); setCertError('');
  };

  if (loading) return <div className="text-center py-20 text-slate-400 animate-pulse">Loading Portfolio...</div>;

  return (
    <div className="max-w-6xl mx-auto pb-16 animate-in fade-in duration-500">
      {/* Page Header */}
      <header className="mb-10">
        <h1 className="text-4xl font-black text-white mb-2">Portfolio Analyzer</h1>
        <p className="text-slate-400 text-lg">Showcase your projects and upload your certificates. AI scores their career impact.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* ══ PROJECTS SECTION (unchanged functionality) ══ */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2"><Code className="text-indigo-400" size={22}/> Projects</h2>
              <p className="text-slate-500 text-xs mt-0.5">{data.projects.length} project{data.projects.length !== 1 ? 's' : ''} analyzed</p>
            </div>
            <button
              onClick={() => { setShowProjModal(true); setProjResult(null); setProjForm({ title:'', description:'', tech_stack:'' }); }}
              className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 text-sm font-semibold transition-colors shadow-lg shadow-indigo-500/20">
              <Plus size={17}/> Add Project
            </button>
          </div>

          <div className="space-y-4 flex-1">
            {data.projects.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-800 rounded-2xl text-center">
                <Code size={36} className="text-slate-700 mb-3" />
                <p className="text-slate-500 font-medium">No projects yet</p>
                <p className="text-slate-600 text-sm mt-1">Click "+ Add Project" to get started</p>
              </div>
            )}
            {data.projects.map(p => (
              <div key={p.id} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-base">{p.title}</h3>
                  <ScoreBadge score={p.complexity_score} />
                </div>
                <p className="text-sm text-slate-400 mb-3 line-clamp-2 leading-relaxed">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.tech_stack?.map((t, i) => (
                    <span key={i} className="text-xs bg-indigo-500/10 text-indigo-400 px-2.5 py-1 rounded-full border border-indigo-500/20">{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ══ CERTIFICATES SECTION — with file upload ══ */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2"><Award className="text-emerald-400" size={22}/> Certificates</h2>
              <p className="text-slate-500 text-xs mt-0.5">{data.certificates.length} certificate{data.certificates.length !== 1 ? 's' : ''} uploaded</p>
            </div>
            <button
              onClick={() => { setShowCertModal(true); setCertResult(null); setCertError(''); }}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 text-sm font-semibold transition-colors shadow-lg shadow-emerald-500/20">
              <Plus size={17}/> Upload
            </button>
          </div>

          <div className="flex-1">
            {data.certificates.length === 0 ? (
              <div
                onClick={() => { setShowCertModal(true); setCertResult(null); }}
                className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-800 hover:border-emerald-600/50 rounded-2xl text-center cursor-pointer transition-all hover:bg-emerald-500/5 group">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 group-hover:bg-emerald-500/10 border border-slate-700 group-hover:border-emerald-500/30 flex items-center justify-center mb-3 transition-all">
                  <Upload size={24} className="text-slate-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                <p className="text-slate-500 font-medium">No certificates yet</p>
                <p className="text-slate-600 text-sm mt-1">Click to upload a certificate image or PDF</p>
              </div>
            ) : (
              <>
                {/* Certificate Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {data.certificates.map(c => <CertCard key={c.id} cert={c} />)}
                </div>
                {/* Add more button at bottom */}
                <button
                  onClick={() => { setShowCertModal(true); setCertResult(null); setCertError(''); }}
                  className="w-full py-3 border-2 border-dashed border-slate-800 hover:border-emerald-600/50 rounded-2xl text-slate-500 hover:text-emerald-400 text-sm flex items-center justify-center gap-2 transition-all hover:bg-emerald-500/5">
                  <Plus size={16}/> Upload another certificate
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ══ PROJECT MODAL ══ */}
      {showProjModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-lg w-full shadow-2xl relative">
            <button onClick={() => setShowProjModal(false)} className="absolute top-5 right-5 text-slate-500 hover:text-white"><X size={20}/></button>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3"><Code className="text-indigo-400" size={24}/> Add New Project</h2>
            {!projResult ? (
              <form onSubmit={handleProjSubmit} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 block">Project Title</label>
                  <input required placeholder="e.g. E-Commerce Platform" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all" value={projForm.title} onChange={e=>setProjForm({...projForm,title:e.target.value})}/>
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 block">Detailed Description</label>
                  <textarea required placeholder="Describe what problem it solves, how you built it, what impact it had..." className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none resize-none focus:border-indigo-500 transition-all leading-relaxed" value={projForm.description} onChange={e=>setProjForm({...projForm,description:e.target.value})}/>
                </div>
                <div>
                  <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 block">Tech Stack <span className="text-slate-600 normal-case">(comma separated)</span></label>
                  <input required placeholder="React, FastAPI, PostgreSQL, Docker" className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all" value={projForm.tech_stack} onChange={e=>setProjForm({...projForm,tech_stack:e.target.value})}/>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={()=>setShowProjModal(false)} className="flex-1 py-3 text-slate-400 font-bold hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                  <button type="submit" disabled={projLoading} className="flex-1 py-3 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex justify-center items-center gap-2">
                    {projLoading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Analyzing...</> : <><ZapIcon size={16}/>Analyze Impact</>}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center space-y-4">
                <CheckCircle size={52} className="text-emerald-500 mx-auto" />
                <div className="text-5xl font-black text-white">{projResult.score}<span className="text-base text-slate-500">/100</span></div>
                <div className="inline-block px-4 py-1.5 bg-indigo-500/20 text-indigo-400 font-bold uppercase rounded-xl border border-indigo-500/30 tracking-wider text-sm">{projResult.classification} Level</div>
                <p className="text-slate-300 text-sm leading-relaxed">{projResult.suggestions}</p>
                <button onClick={()=>setShowProjModal(false)} className="w-full py-3 border border-slate-700 hover:bg-slate-800 rounded-xl font-bold transition-colors">Close</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ CERTIFICATE UPLOAD MODAL ══ */}
      {showCertModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-lg w-full shadow-2xl relative">
            <button onClick={closeCertModal} className="absolute top-5 right-5 text-slate-500 hover:text-white"><X size={20}/></button>

            {!certResult ? (
              <>
                <h2 className="text-2xl font-bold mb-2 flex items-center gap-3"><Award className="text-emerald-400" size={24}/> Upload Certificate</h2>
                <p className="text-slate-400 text-sm mb-6">Upload an image or PDF of your certificate. We'll analyze its career value.</p>

                {certError && (
                  <div className="mb-4 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                    <AlertCircle size={16}/> {certError}
                  </div>
                )}

                <form onSubmit={handleCertUpload} className="space-y-5">
                  {/* Drag-and-drop zone */}
                  <div>
                    <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-2 block">Certificate File</label>
                    <CertUploadZone onFileSelect={setCertFile} file={certFile} />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 block">Certificate Title</label>
                      <input
                        required
                        placeholder="e.g. AWS Cloud Practitioner"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition-all"
                        value={certMeta.title}
                        onChange={e=>setCertMeta({...certMeta,title:e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1 block">Issued By</label>
                      <input
                        required
                        placeholder="e.g. Coursera / Google"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-emerald-500 transition-all"
                        value={certMeta.issuer}
                        onChange={e=>setCertMeta({...certMeta,issuer:e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button type="button" onClick={closeCertModal} className="flex-1 py-3 text-slate-400 font-bold hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
                    <button type="submit" disabled={certLoading || !certFile} className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex justify-center items-center gap-2">
                      {certLoading
                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Uploading...</>
                        : <><Upload size={16}/>Upload &amp; Analyze</>}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  <Award size={32} className="text-emerald-400" />
                </div>
                <p className="font-bold text-lg">Certificate Uploaded!</p>
                <div className="text-5xl font-black text-white">{certResult.usefulness_score}<span className="text-base text-slate-500">/100</span></div>
                <div className={`inline-block px-4 py-1.5 font-bold uppercase rounded-xl border tracking-wider text-sm
                  ${certResult.classification === 'high' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : certResult.classification === 'medium' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                  : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                  {certResult.classification} Relevance
                </div>
                <div className="flex items-center gap-1.5 justify-center text-amber-400">
                  {[...Array(5)].map((_,i) => <Star key={i} size={16} fill={i < Math.round(certResult.usefulness_score/20) ? 'currentColor' : 'none'}/>)}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">{certResult.suggestions}</p>
                <button onClick={closeCertModal} className="w-full py-3 border border-slate-700 hover:bg-slate-800 rounded-xl font-bold transition-colors">Done</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
