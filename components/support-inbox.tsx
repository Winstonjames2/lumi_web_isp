"use client";

import { ArrowUpRight, MessageSquare, RefreshCw, Search, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api, displayDate, send, ticketStatuses, type Ticket, type TicketMessage, type TicketThread } from "@/lib/academic-api";
import { statusLabel } from "@/lib/academic-i18n";
import { useLumi } from "./academic-workspace";

type StatusChanged = (id: number, status: Ticket["status"]) => void;

export function SupportInbox({ tickets, selectedId, onSelect, onStatus, staff = false }: {
  tickets: Ticket[];
  selectedId: number | undefined;
  onSelect: (id: number) => void;
  onStatus: StatusChanged;
  staff?: boolean;
}) {
  const { locale } = useLumi();
  const t = useTranslations("supportInbox");
  const [query, setQuery] = useState("");
  const selected = tickets.find(ticket => ticket.id === selectedId) ?? tickets[0];
  const needle = query.trim().replace(/^#/, "").toLowerCase();
  const filtered = tickets.filter(ticket => [ticket.id, ticket.subject, ticket.customer_name, ticket.message]
    .some(value => String(value ?? "").toLowerCase().includes(needle)));
  const open = tickets.filter(ticket => ticket.status !== "resolved").length;

  return (
    <div className="support-inbox">
      <section className="support-queue" aria-label={t("tickets")}>
        <header>
          <div className="support-queue-title"><h2>{t("tickets")}</h2><span>{t("openCount", { count: open })}</span></div>
          {tickets.length > 0 && <label className="search-input">
            <Search size={16} aria-hidden="true" />
            <input aria-label={t("search")} placeholder={t("search")} value={query} onChange={event => setQuery(event.target.value)} />
          </label>}
        </header>
        {filtered.length > 0 ? <ul className="support-ticket-list">
          {filtered.map(ticket => <li key={ticket.id}>
            <button type="button" aria-current={selected?.id === ticket.id ? "true" : undefined} onClick={() => onSelect(ticket.id)}>
              <strong>{ticket.subject}</strong><ArrowUpRight size={15} aria-hidden="true" />
              {staff && ticket.customer_name && <span className="support-company">{ticket.customer_name}</span>}
              <span className="support-ticket-meta">
                <span>#{ticket.id}</span><span className={`status status-${ticket.status}`}>{statusLabel(locale, ticket.status)}</span>
              </span>
            </button>
          </li>)}
        </ul> : <p className="support-queue-empty">{t(tickets.length ? "noResults" : "empty")}</p>}
      </section>
      {selected ? <SupportThread key={selected.id} ticket={selected} staff={staff} onStatus={onStatus} /> : (
        <div className="support-thread-empty"><MessageSquare size={28} aria-hidden="true" /><p>{t("emptyThread")}</p></div>
      )}
    </div>
  );
}

function SupportThread({ ticket, staff, onStatus }: { ticket: Ticket; staff: boolean; onStatus: StatusChanged }) {
  const { locale, busy, run, t: workspace } = useLumi();
  const t = useTranslations("supportInbox");
  const endpoint = `${staff ? "admin" : "customer"}/tickets/${ticket.id}`;
  const [thread, setThread] = useState<TicketThread>();
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const transcript = useRef<HTMLOListElement>(null);
  const status = thread?.status ?? ticket.status;
  const dateTime = new Intl.DateTimeFormat(locale === "mm" ? "my-MM" : "en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Yangon",
  });

  useEffect(() => {
    const controller = new AbortController();
    api<TicketThread>(endpoint, { signal: controller.signal }).then(result => {
      if (controller.signal.aborted) return;
      setThread(result);
      onStatus(result.id, result.status);
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : t("loadError"));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [attempt, endpoint, onStatus, t]);

  const lastMessageId = thread?.support_ticket_messages.at(-1)?.id;
  useEffect(() => {
    const list = transcript.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastMessageId]);

  function refresh() {
    setError("");
    setLoading(true);
    setAttempt(value => value + 1);
  }

  async function reply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get("body") ?? "").trim();
    if (!body || busy || loading) return;
    const sent = await run(async () => {
      const message = await send<TicketMessage>(`${endpoint}/messages`, { body });
      setThread(current => current && { ...current, support_ticket_messages: [...current.support_ticket_messages, message] });
      refresh();
    }, t("replySent"));
    if (sent) form.reset();
  }

  async function changeStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new FormData(event.currentTarget).get("status");
    if (next === status || busy || loading) return;
    await run(async () => {
      const result = await send<Pick<Ticket, "id" | "status">>(endpoint, { status: next }, "PATCH");
      setThread(current => current && { ...current, status: result.status });
      onStatus(result.id, result.status);
    }, t("statusSaved"));
  }

  function message(author: TicketMessage["author_role"], body: string, created: string | null, key: number) {
    const own = author === (staff ? "admin" : "customer");
    const label = author === "admin" ? t("lumiSupport") : staff ? ticket.customer_name || t("customer") : t("you");
    return <li className={`support-message${own ? " is-own" : ""}`} key={key}>
      <div className="support-message-meta"><strong>{label}</strong>{created && <time dateTime={created}>{dateTime.format(new Date(created))}</time>}</div>
      <p>{body}</p>
    </li>;
  }

  return (
    <section className="support-thread" aria-labelledby="support-thread-title">
      <header className="support-thread-header">
        <div>
          <h2 id="support-thread-title">{ticket.subject}</h2>
          <p>#{ticket.id} · <time dateTime={ticket.created_at}>{displayDate(ticket.created_at, locale)}</time> · {statusLabel(locale, status)}</p>
        </div>
        <button type="button" className="button secondary small" onClick={refresh} disabled={loading || busy}>
          <RefreshCw size={15} aria-hidden="true" />{t("refresh")}
        </button>
      </header>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {!thread && loading && <p className="support-thread-loading" role="status">{workspace("loading")}</p>}
      {thread && <>
        {staff && <form className="support-status-form" key={status} onSubmit={changeStatus}>
          <label htmlFor="support-ticket-status">{t("status")}</label>
          <select id="support-ticket-status" name="status" defaultValue={status} disabled={loading || busy}>
            {ticketStatuses.map(value => <option key={value} value={value}>{statusLabel(locale, value)}</option>)}
          </select>
          <button className="button secondary small" disabled={loading || busy}>{t("saveStatus")}</button>
        </form>}
        <ol className="support-transcript" ref={transcript} aria-label={t("conversation")} tabIndex={0}>
          {message("customer", thread.message, thread.created_at, 0)}
          {thread.support_ticket_messages.map(reply => message(reply.author_role, reply.body, reply.created_at, reply.id))}
        </ol>
        {status === "resolved" ? <p className="support-resolved">{t("resolvedMessage")}</p> : (
          <form className="support-composer" onSubmit={reply}>
            <label className="field"><span>{t("reply")}</span><textarea name="body" rows={3} maxLength={5000} required /></label>
            <button className="button small" disabled={busy || loading}><Send size={15} aria-hidden="true" />{t("sendReply")}</button>
          </form>
        )}
      </>}
    </section>
  );
}
