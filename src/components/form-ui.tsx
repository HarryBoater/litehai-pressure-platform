"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { LoaderCircle, CheckCircle2, AlertCircle, Upload } from "lucide-react";
import type { FormState } from "@/lib/actions/auth";

export function SubmitButton({ children, className = "button button-red" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending ? <><LoaderCircle size={17} className="spin" aria-hidden="true"/>正在保存…</> : children}</button>;
}
export function FormFeedback({ state }: { state: FormState }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state.error || state.errors) ref.current?.focus(); }, [state]);
  const errors = state.errors ? Object.values(state.errors).flat() : [];
  return <div aria-live="polite" tabIndex={-1} ref={ref}>{state.error || errors.length ? <div className="alert alert-error"><AlertCircle size={18} aria-hidden="true"/><div>{state.error}{errors.map((e,i) => <p key={i}>{e}</p>)}</div></div> : null}{state.success ? <div className="alert alert-success"><CheckCircle2 size={18} aria-hidden="true"/><span>{state.success}</span></div> : null}</div>;
}
export function Field({ label, name, type = "text", required = false, defaultValue, placeholder, autoComplete, hint, minLength, maxLength, readOnly = false, error }: { label: string; name: string; type?: string; required?: boolean; defaultValue?: string; placeholder?: string; autoComplete?: string; hint?: string; minLength?: number; maxLength?: number; readOnly?: boolean; error?: string[] }) {
  return <label className="field"><span>{label}{required ? <b aria-hidden="true"> *</b> : null}</span><input name={name} type={type} required={required} defaultValue={defaultValue} placeholder={placeholder} autoComplete={autoComplete || "off"} minLength={minLength} maxLength={maxLength} readOnly={readOnly} spellCheck={type === "email" ? false : undefined} aria-invalid={!!error?.length} aria-describedby={error?.length ? `${name}-error` : undefined}/>{hint ? <small>{hint}</small> : null}{error?.length ? <small id={`${name}-error`} className="field-error">{error[0]}</small> : null}</label>;
}
export function TextArea({ name, label, defaultValue, required, rows = 6, placeholder, maxLength = 50000, error }: { name: string; label: string; defaultValue?: string; required?: boolean; rows?: number; placeholder?: string; maxLength?: number; error?: string[] }) {
  return <label className="field"><span>{label}{required ? <b aria-hidden="true"> *</b> : null}</span><textarea name={name} defaultValue={defaultValue} required={required} rows={rows} placeholder={placeholder} maxLength={maxLength} aria-invalid={!!error?.length} aria-describedby={error?.length ? `${name}-error` : undefined}/>{error?.length ? <small id={`${name}-error`} className="field-error">{error[0]}</small> : null}</label>;
}
export function ImageUpload({ name = "image", defaultValue = "" }: { name?: string; defaultValue?: string }) {
  const [url, setUrl] = useState(defaultValue); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setError(""); setBusy(true);
    try { const body = new FormData(); body.append("file", file); const res = await fetch("/api/uploads", { method: "POST", body }); const data = await res.json(); if (!res.ok) throw new Error(data.error); setUrl(data.url); }
    catch (e) { setError(e instanceof Error ? e.message : "上传失败，请重试。"); } finally { setBusy(false); }
  }
  return <div className="field"><span>展示图片</span><input name={name} value={url} onChange={e=>setUrl(e.target.value)} aria-label="图片路径" placeholder="/images/legacy/图片文件.webp…" autoComplete="off"/><label className="upload-control"><Upload size={16} aria-hidden="true"/>{busy ? "正在上传…" : "上传 JPG、PNG 或 WebP 图片"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>upload(e.target.files?.[0])} disabled={busy}/></label><small>最多 5 MB，上传后需保存内容才会用于前台。</small><span role="status" className="field-error">{error}</span>{url.startsWith("/images/") || url.startsWith("/uploads/") ? <img className="upload-preview" src={url} alt="当前展示图片预览" width={240} height={160}/> : null}</div>;
}
export function UnsavedChanges() {
  useEffect(() => {
    let dirty = false;
    const change = () => { dirty = true; };
    const submit = () => { dirty = false; };
    const warn = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); event.returnValue = ""; } };
    const click = (event: MouseEvent) => { const target = event.target as Element; const anchor = target.closest("a[href]"); if (dirty && anchor && !anchor.getAttribute("href")?.startsWith("#") && !window.confirm("您有尚未保存的修改，确定离开此页面？")) event.preventDefault(); };
    document.addEventListener("input", change); document.addEventListener("submit", submit); document.addEventListener("click", click, true); window.addEventListener("beforeunload", warn);
    return () => { document.removeEventListener("input", change); document.removeEventListener("submit", submit); document.removeEventListener("click", click, true); window.removeEventListener("beforeunload", warn); };
  }, []);
  return null;
}
export function ConfirmButton({ children, message, className = "text-button" }: { children: React.ReactNode; message: string; className?: string }) { return <button className={className} type="submit" onClick={e=>{if(!window.confirm(message)) e.preventDefault();}}>{children}</button>; }
