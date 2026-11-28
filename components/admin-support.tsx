"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { api, type Ticket } from "@/lib/academic-api";
import { PageTitle, useLumi } from "./academic-workspace";
import { SupportInbox } from "./support-inbox";
import { WorkspaceSkeleton } from "./workspace-skeleton";

export function AdminSupport() {
  const { t } = useLumi();
  const copy = useTranslations("supportInbox");
  const [tickets, setTickets] = useState<Ticket[]>();
  const [selectedId, setSelectedId] = useState<number>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api<Ticket[]>("admin/tickets", { signal: controller.signal }).then(rows => {
      if (!controller.signal.aborted) setTickets(rows);
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : copy("loadError"));
    });
    return () => controller.abort();
  }, [attempt, copy]);

  const updateStatus = useCallback((id: number, status: Ticket["status"]) => {
    setTickets(current => current?.map(ticket => ticket.id === id && ticket.status !== status ? { ...ticket, status } : ticket));
  }, []);

  return <>
    <div className="workspace-heading-row"><PageTitle title={t("tickets")}>{copy("adminIntro")}</PageTitle></div>
    {error ? <p className="inline-error" role="alert">{error} <button onClick={() => { setError(""); setAttempt(value => value + 1); }}>{copy("retry")}</button></p>
      : tickets ? <div className="workspace-body"><SupportInbox staff tickets={tickets} selectedId={selectedId} onSelect={setSelectedId} onStatus={updateStatus} /></div>
        : <WorkspaceSkeleton area="admin" tab="tickets" label={t("loading")} />}
  </>;
}
