"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen, Plus, Send, Server } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { send, type Ticket } from "@/lib/academic-api";
import { Field, useLumi } from "../academic-workspace";
import { SupportInbox } from "../support-inbox";

export function CustomerSupport({ tickets, onCreated, onStatus }: {
  tickets: Ticket[];
  onCreated: (ticket: Ticket) => void;
  onStatus: (id: number, status: Ticket["status"]) => void;
}) {
  const { t, href, busy, run } = useLumi();
  const copy = useTranslations("supportInbox");
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<number>();

  async function createTicket(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    await run(async () => {
      const ticket = await send<Ticket>("customer/tickets", fields);
      onCreated(ticket);
      setSelectedId(ticket.id);
      setCreating(false);
    }, copy("created"));
  }

  return (
    <div className="customer-support">
      <div className="support-toolbar">
        <div className="actions">
          <Link className="text-link" href={href("manual")}><BookOpen size={16} aria-hidden="true" />{t("manuals")}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          <Link className="text-link" href={href("portal/instances")}><Server size={16} aria-hidden="true" />{t("services")}<ArrowUpRight size={14} aria-hidden="true" /></Link>
        </div>
        <button type="button" className="button small" aria-expanded={creating} onClick={() => setCreating(open => !open)} disabled={busy}>
          <Plus size={16} aria-hidden="true" />{copy("newTicket")}
        </button>
      </div>
      {creating && <form onSubmit={createTicket} className="workspace-form support-form">
        <fieldset disabled={busy}>
          <header><h2>{copy("createTicket")}</h2><p>{copy("createDetails")}</p></header>
          <Field name="subject" label={t("subject")} />
          <label className="field"><span>{t("message")}</span><textarea name="message" rows={5} required maxLength={5000} /></label>
          <div className="actions">
            <button className="button"><Send size={16} aria-hidden="true" />{copy("sendTicket")}</button>
            <button className="button secondary" type="button" onClick={() => setCreating(false)}>{t("cancel")}</button>
          </div>
        </fieldset>
      </form>}
      <SupportInbox tickets={tickets} selectedId={selectedId} onSelect={setSelectedId} onStatus={onStatus} />
    </div>
  );
}
