"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { estimatedCompletionTime, forms, getForm, introduction, surveyTitle, thankYou, type Answer, type Answers, type Question, type ResearchForm } from "@/lib/research/forms";
import { validateSubmission } from "@/lib/research/validation";

const inputClass = "mt-2 w-full border border-line-strong bg-ink-soft px-4 py-3 text-sm text-cream placeholder:text-smoke focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30";
const buttonClass = "inline-flex min-h-12 items-center justify-center gap-2 border border-gold/50 px-5 py-3 text-sm font-medium text-cream transition-colors hover:border-gold-bright hover:bg-raise-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-50";
const contactQuestionIds = new Set(["name", "email", "phone"]);

function QuestionField({ question, value, error, onChange }: { question: Question; value: Answer | undefined; error?: string; onChange: (value: Answer) => void }) {
  const id = `research-${question.id}`;
  const errorId = `${id}-error`;
  const helpId = question.helpText ? `${id}-help` : undefined;
  const describedBy = [helpId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  const questionLabel = (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span>{question.label}</span>
      <span className={`font-mono text-[9px] tracking-[0.16em] uppercase ${question.required ? "text-gold-bright" : "text-fog"}`}>
        {question.required ? "Required" : "Optional"}
      </span>
    </span>
  );
  const helpText = question.helpText && (
    <p id={helpId} className="mt-2 text-xs leading-relaxed text-fog">{question.helpText}</p>
  );
  const errorMessage = error && (
    <p id={errorId} className="mt-2 text-xs text-fail" role="alert">{error}</p>
  );
  const textValue = typeof value === "string" ? value : "";
  const checkedValues = Array.isArray(value) ? value : [];
  if (question.type === "text" || question.type === "email" || question.type === "phone") {
    return (
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm leading-relaxed text-cream">{questionLabel}</label>
        {helpText}
        <input id={id} name={question.id} className={inputClass} type={question.type === "email" ? "email" : question.type === "phone" ? "tel" : "text"} maxLength={question.maxLength} value={textValue} onChange={(event) => onChange(event.target.value)} autoComplete={question.id === "phone" ? "tel" : question.id === "email" ? "email" : "off"} placeholder={question.id === "phone" ? "+256 …" : "Your answer"} aria-invalid={Boolean(error)} aria-describedby={describedBy} />
        {errorMessage}
      </div>
    );
  }
  if (question.type === "long-text") {
    return (
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm leading-relaxed text-cream">{questionLabel}</label>
        {helpText}
        <textarea id={id} name={question.id} className={`${inputClass} min-h-32 resize-y`} maxLength={question.maxLength} value={textValue} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={describedBy} />
        {errorMessage}
      </div>
    );
  }
  return (
    <fieldset className="min-w-0" aria-invalid={Boolean(error)}>
      <legend className="text-sm leading-relaxed text-cream">{questionLabel}</legend>
      {helpText}
      {question.type === "choice" && (
        <div className="mt-3 flex flex-wrap gap-3">
          {question.options.map((option) => <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-3 border px-4 text-sm transition-colors ${value === option ? "border-gold bg-gold/10 text-cream" : "border-line-strong text-fog hover:border-gold/60"}`}>
            <input className="accent-gold" type="radio" name={question.id} value={option} checked={value === option} onChange={() => onChange(option)} aria-describedby={describedBy} />{option}
          </label>)}
        </div>
      )}
      {question.type === "checkboxes" && (
        <div className="mt-3 flex flex-wrap gap-3">
          {question.options.map((option) => <label key={option} className={`flex min-h-11 cursor-pointer items-center gap-3 border px-4 text-sm transition-colors ${checkedValues.includes(option) ? "border-gold bg-gold/10 text-cream" : "border-line-strong text-fog hover:border-gold/60"}`}>
            <input className="accent-gold" type="checkbox" name={question.id} value={option} checked={checkedValues.includes(option)} onChange={(event) => onChange(event.target.checked ? [...checkedValues, option] : checkedValues.filter((item) => item !== option))} aria-invalid={Boolean(error)} aria-describedby={describedBy} />{option}
          </label>)}
        </div>
      )}
      {question.type === "scale" && (
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fog"><span>{question.minLabel}</span><span>{question.maxLabel}</span></div>
          <div className="mt-2 grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((number) => <label key={number} className={`flex h-12 cursor-pointer items-center justify-center border text-sm transition-colors ${value === number ? "border-gold bg-gold/15 text-gold-bright" : "border-line-strong text-fog hover:border-gold/60"}`}>
              <input className="sr-only" type="radio" name={question.id} value={number} checked={value === number} onChange={() => onChange(number)} aria-describedby={describedBy} />{number}
            </label>)}
          </div>
        </div>
      )}
      {errorMessage}
    </fieldset>
  );
}

function AudiencePicker({ onSelect }: { onSelect: (form: ResearchForm) => void }) {
  return <div className="space-y-8">
    <section className="max-w-3xl">
      <h2 className="font-display text-2xl text-cream md:text-3xl">{surveyTitle}</h2>
      <p className="mt-3 text-sm leading-relaxed text-fog">Choose the audience that best describes you.</p>
      <div className="mt-5 space-y-3 border-l border-gold/50 pl-4 text-sm leading-relaxed text-fog">
        {introduction.map((text) => <p key={text}>{text}</p>)}
      </div>
      <p className="mt-5 font-mono text-[10px] tracking-[0.16em] text-gold-bright uppercase">{estimatedCompletionTime}</p>
    </section>
    <div className="grid gap-4 sm:grid-cols-2">{forms.map((form) => <button key={form.key} type="button" onClick={() => onSelect(form)} className="group min-h-36 cursor-pointer border border-line-strong bg-raise p-5 text-left transition-colors hover:border-gold/70 hover:bg-raise-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
      <span className="font-display text-xl text-cream">{form.title}</span><span className="mt-2 block text-sm leading-relaxed text-fog">{form.introduction}</span><span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] tracking-widest text-gold uppercase">Open form <ArrowRight size={13} aria-hidden="true" /></span>
    </button>)}</div>
  </div>;
}

function AudienceForm({ form, onBack, onComplete }: { form: ResearchForm; onBack: () => void; onComplete: () => void }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [followUp, setFollowUp] = useState("");
  const consented = Array.isArray(answers.consent) && answers.consent.includes("I consent");
  const grouped = useMemo(() => form.questions.reduce<Record<string, Question[]>>((all, question) => {
    (all[question.section] ??= []).push(question);
    return all;
  }, {}), [form]);
  function change(id: string, value: Answer) {
    setAnswers((current) => ({ ...current, [id]: value }));
    setValidationErrors((current) => {
      if (!current[id]) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
    if (id === "follow_up") {
      setFollowUp(String(value));
      if (value === "No") setAnswers((current) => ({ ...current, follow_up: value, name: "", email: "", phone: "" }));
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consented || pending) return;
    const validation = validateSubmission({ audience: form.key, answers, website: "" });
    if (validation.status === "invalid") {
      setValidationErrors(validation.errors);
      setError("Please fix the highlighted answers before submitting.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/research", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audience: form.key, answers, website: "" }) });
      if (response.status === 429) {
        setError("Too many submissions from this network. Please try again later.");
        return;
      }
      if (!response.ok) throw new Error("save failed");
      onComplete();
    } catch {
      setError("Your responses were not sent. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return <div>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h2 className="font-display text-2xl text-cream md:text-3xl">{form.heading}</h2>
        <p className="mt-2 text-sm leading-relaxed text-fog">{form.introduction}</p>
      </div>
      <p className="shrink-0 font-mono text-[10px] tracking-[0.16em] text-gold-bright uppercase">{estimatedCompletionTime}</p>
    </div>
    <div className="mt-5 space-y-3 border-l border-gold/50 pl-4 text-sm leading-relaxed text-fog">{introduction.map((text) => <p key={text}>{text}</p>)}</div>
    <button type="button" onClick={onBack} className="mt-6 inline-flex cursor-pointer items-center gap-2 text-xs text-fog transition-colors hover:text-cream focus-visible:outline-2 focus-visible:outline-gold"><ArrowLeft size={14} aria-hidden="true" /> Change audience</button>
    <form className="mt-8 space-y-8" onSubmit={submit}>
      <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">Leave this field empty<input tabIndex={-1} autoComplete="off" name="website" value="" readOnly /></label>
      {Object.entries(grouped).map(([section, questions]) => <section key={section} className="border-t border-line pt-6">
        <h3 className="mb-5 font-mono text-[10px] tracking-[0.25em] text-gold uppercase">{section}</h3>
        <div className="grid gap-6 md:grid-cols-2">{questions.filter((question) => !contactQuestionIds.has(question.id) || followUp === "Yes").map((question) => <div key={question.id} className={question.type === "long-text" ? "md:col-span-2" : ""}>
          <QuestionField question={question} value={answers[question.id]} error={validationErrors[question.id]} onChange={(value) => change(question.id, value)} />
        </div>)}</div>
      </section>)}
      {error && <p role="alert" className="border border-fail/40 bg-fail-soft p-4 text-sm text-cream">{error}</p>}
      <div className="flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-lg text-xs leading-relaxed text-fog">Consent and the marked core answers are required. Narratives and contact details are optional; contact is only collected if you choose follow-up.</p>
        <button className={buttonClass} type="submit" disabled={!consented || pending}>{pending ? <><LoaderCircle size={16} className="animate-spin" /> Sending…</> : <>Submit responses <ArrowRight size={16} /></>}</button>
      </div>
    </form>
  </div>;
}

export function ResearchFormPanel() {
  const [selected, setSelected] = useState<ResearchForm | null>(null);
  const [complete, setComplete] = useState(false);
  useEffect(() => {
    const match = getForm(new URLSearchParams(window.location.search).get("audience"));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (match) setSelected(match);
  }, []);
  function select(form: ResearchForm | null) {
    setSelected(form);
    setComplete(false);
    const url = new URL(window.location.href);
    if (form) url.searchParams.set("audience", form.key);
    else url.searchParams.delete("audience");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }
  let content: ReactNode;
  if (complete) content = <div className="mx-auto max-w-2xl py-16 text-center"><span className="mx-auto flex size-14 items-center justify-center border border-ok/40 bg-ok-soft text-ok"><Check aria-hidden="true" /></span><h2 className="mt-6 font-display text-3xl text-cream">Thank you</h2><p className="mt-4 text-base leading-relaxed text-fog">{thankYou}</p></div>;
  else if (selected) content = <AudienceForm key={selected.key} form={selected} onBack={() => select(null)} onComplete={() => setComplete(true)} />;
  else content = <AudiencePicker onSelect={select} />;
  return <div data-research-interaction className="editorial-card mx-auto w-full max-w-5xl px-5 py-4 text-left [touch-action:pan-y] [user-select:text] sm:px-8 md:py-6">
    {content}
  </div>;
}
