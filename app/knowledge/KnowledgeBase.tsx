'use client';

import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { api, type KnowledgeDocumentRecord } from '@/lib/api';
import AppNavigation from '@/components/AppNavigation';
import Link from 'next/link';

export default function KnowledgeBase() {
  const [documents, setDocuments] = useState<KnowledgeDocumentRecord[]>([]);
  const [results, setResults] = useState<{ id: string; fileName: string; excerpt: string; createdAt: string }[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function load() { const response = await api.getDocuments(); setDocuments(response.documents); }
  useEffect(() => { void load().catch((caught) => setError(caught instanceof Error ? caught.message : 'Knowledge base could not be loaded.')); }, []);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; if (!file) return;
    setBusy(true); setError('');
    try { await api.uploadDocument(file); await load(); event.target.value = ''; }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'File could not be uploaded.'); }
    finally { setBusy(false); }
  }
  async function search(event: FormEvent) {
    event.preventDefault(); setError('');
    try { const response = await api.searchDocuments(query); setResults(response.results); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Search failed.'); }
  }
  async function remove(id: string) {
    try { await api.deleteDocument(id); setDocuments((items) => items.filter((item) => item.id !== id)); setResults((items) => items.filter((item) => item.id !== id)); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Document could not be deleted.'); }
  }
  return <><AppNavigation /><main className="min-h-screen bg-[#f5f6f2] px-4 py-6 text-[#24352e] sm:px-6 sm:py-8 lg:px-8"><div className="mx-auto max-w-5xl">
    <header className="mb-7 flex flex-wrap items-start justify-between gap-4"><div className="min-w-0"><h1 className="text-2xl font-bold sm:text-3xl">Business knowledge base</h1><p className="mt-1 max-w-2xl text-sm text-[#68716e]">Workspace documents are isolated and can be searched by Atlas analysis.</p></div><Link href="/workspace" className="rounded-full border bg-white px-4 py-2 text-sm font-semibold">Command centre</Link></header>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    <section className="rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="text-lg font-bold">Add a source document</h2><p className="mt-1 text-sm text-[#68716e]">PDF, DOCX, XLSX, CSV, TXT, or Markdown; maximum 10 MB.</p><input type="file" accept=".pdf,.docx,.xlsx,.csv,.txt,.md" disabled={busy} onChange={(event) => void upload(event)} className="mt-4 block w-full text-sm" />{busy && <p className="mt-2 text-sm">Reading and indexing document…</p>}</section>
    <form onSubmit={search} className="mt-5 flex flex-col gap-2 rounded-2xl border border-[#e3e8e1] bg-white p-3 sm:flex-row sm:p-4"><input minLength={2} required value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the workspace knowledge base" className="min-w-0 flex-1 rounded-lg border border-[#dce3dc] px-3 py-2" /><button className="rounded-lg bg-[#25483d] px-4 py-2 font-semibold text-white">Search</button></form>
    {results.length > 0 && <section className="mt-5 rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="font-bold">Search evidence</h2><ul className="mt-3 space-y-3">{results.map((result) => <li key={result.id} className="rounded-xl bg-[#f8faf7] p-4"><b>{result.fileName}</b><p className="mt-1 text-sm leading-6 text-[#46544c]">…{result.excerpt}…</p></li>)}</ul></section>}
    <section className="mt-5 rounded-2xl border border-[#e3e8e1] bg-white p-5"><h2 className="font-bold">Documents ({documents.length})</h2><ul className="mt-3 divide-y divide-[#edf0eb]">{documents.map((document) => <li key={document.id} className="flex items-center justify-between gap-3 py-3"><div><p className="font-semibold">{document.fileName}</p><p className="text-xs text-[#79827d]">{new Date(document.createdAt).toLocaleString()}</p></div><button onClick={() => void remove(document.id)} className="text-sm text-red-700 underline">Remove</button></li>)}</ul>{documents.length === 0 && <p className="mt-3 text-sm text-[#68716e]">No documents uploaded yet.</p>}</section>
  </div></main></>;
}
