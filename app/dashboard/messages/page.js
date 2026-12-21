"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "../../components/Icons";
import { confirmDelete, toastSuccess, showError } from "../../components/swal";
import { EmptyState, GhostBtn, IconAction, Modal, PageHeader, PrimaryBtn, inputCls, tdCls, thCls } from "../components/ui";

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all"); // all | new | replied
  const [replyFor, setReplyFor] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [replyErr, setReplyErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/messages", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not load messages.");
        setMessages([]);
        return;
      }
      setMessages(data.messages || []);
    } catch {
      setError("Could not reach the server.");
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = window.setTimeout(load, 0);
    return () => window.clearTimeout(t);
  }, [load]);

  const filtered = messages.filter((m) => tab === "all" || m.status === tab);
  const newCount = messages.filter((m) => m.status === "new").length;

  const openReply = (m) => {
    setReplyFor(m);
    setReplyText(m.reply || "");
    setReplyErr("");
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!replyFor) return;
    if (replyText.trim().length < 2) {
      setReplyErr("Please write a reply first.");
      return;
    }
    setSending(true);
    setReplyErr("");
    try {
      const res = await fetch("/api/messages/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: replyFor.id, reply: replyText.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setReplyErr(data.error || "Could not send reply.");
        return;
      }
      toastSuccess("Reply sent", data.message || `Reply emailed to ${replyFor.email}.`);
      setReplyFor(null);
      setReplyText("");
      await load();
    } catch {
      setReplyErr("Could not reach the server.");
    } finally {
      setSending(false);
    }
  };

  const remove = async (m) => {
    if (!(await confirmDelete(`Delete message from ${m.name}?`, "This message will be removed permanently."))) return;
    try {
      const res = await fetch("/api/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: m.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showError("Delete failed", data.error || "Could not delete message.");
        return;
      }
      toastSuccess("Message deleted", `Message from ${m.name} removed.`);
      await load();
    } catch {
      showError("Delete failed", "Could not reach the server.");
    }
  };

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle="Customer messages from the website. Read each message and reply — the reply is emailed directly to the customer's email address."
      >
        <GhostBtn onClick={load}>
          <Icon name="refresh" className="h-4 w-4" /> Refresh
        </GhostBtn>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All" },
            { id: "new", label: "New" },
            { id: "replied", label: "Replied" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                tab === t.id ? "bg-slate-900 text-white shadow-md" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-teal-300"
              }`}
            >
              {t.label}{" "}
              <span className={tab === t.id ? "text-teal-300" : "text-slate-400"}>
                ({t.id === "all" ? messages.length : messages.filter((m) => m.status === t.id).length})
              </span>
            </button>
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-400">
          {newCount} new message(s) waiting for reply
        </span>
      </div>

      {error && (
        <div className="mb-5 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-semibold text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl bg-white px-6 py-12 text-center ring-1 ring-slate-100">
          <span className="mx-auto block h-7 w-7 animate-spin rounded-full border-2 border-teal-200 border-t-teal-600" />
          <p className="mt-3 text-sm font-semibold text-slate-500">Loading messages…</p>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="mail"
          title={messages.length === 0 ? "No messages yet" : "No messages in this filter"}
          desc={
            messages.length === 0
              ? "When a customer verifies their email on the Contact page and sends a message, it will appear here."
              : "Try another filter to see more messages."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-[1.5rem] bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-100">
          <table className="w-full min-w-[900px]">
            <thead className="border-b border-slate-100 bg-slate-50/70">
              <tr>
                <th className={thCls}>From</th>
                <th className={thCls}>Subject</th>
                <th className={thCls}>Message</th>
                <th className={thCls}>Status</th>
                <th className={`${thCls} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.id} className="transition hover:bg-teal-50/50">
                  <td className={tdCls}>
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <span className="block text-xs font-medium text-slate-400">{m.email}</span>
                    {m.phone && <span className="block text-xs font-medium text-slate-400">{m.phone}</span>}
                  </td>
                  <td className={tdCls}>
                    <span className="font-semibold text-slate-800">{m.subject || "—"}</span>
                    <span className="block text-xs font-medium text-slate-400">
                      {m.createdAt ? new Date(m.createdAt).toLocaleString("en-PK") : ""}
                    </span>
                  </td>
                  <td className={`${tdCls} max-w-[280px]`}>
                    <p className="truncate text-slate-600">{m.message}</p>
                    {m.reply && <p className="mt-1 truncate text-xs font-semibold text-teal-700">Reply: {m.reply}</p>}
                  </td>
                  <td className={tdCls}>
                    {m.status === "replied" ? (
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-emerald-700 ring-1 ring-emerald-200">
                        Replied
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-amber-700 ring-1 ring-amber-200">
                        New
                      </span>
                    )}
                  </td>
                  <td className={tdCls}>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => openReply(m)}
                        className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-teal-700"
                      >
                        <Icon name="mail" className="h-3.5 w-3.5" /> {m.status === "replied" ? "Edit Reply" : "Reply"}
                      </button>
                      <IconAction icon="trash" label={`Delete message from ${m.name}`} danger onClick={() => remove(m)} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {replyFor && (
        <Modal
          title={`Reply to ${replyFor.name}`}
          subtitle={`Reply will be emailed to ${replyFor.email}`}
          onClose={() => setReplyFor(null)}
          wide
        >
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">Customer message</p>
            <p className="mt-1 whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">{replyFor.message}</p>
            <p className="mt-2 text-xs text-slate-400">
              {replyFor.subject} · {replyFor.phone || "no phone"}
            </p>
          </div>
          <form onSubmit={sendReply} noValidate className="mt-4">
            <label className="mb-1.5 block text-[13px] font-bold text-slate-600">Your reply *</label>
            <textarea
              rows={5}
              value={replyText}
              onChange={(e) => {
                setReplyText(e.target.value);
                setReplyErr("");
              }}
              placeholder="Write your reply to the customer…"
              className={`${inputCls} resize-none`}
              autoFocus
            />
            {replyErr && <p className="mt-1.5 text-[13px] font-semibold text-red-600">{replyErr}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <GhostBtn onClick={() => setReplyFor(null)}>Cancel</GhostBtn>
              <PrimaryBtn type="submit">
                <Icon name="mail" className="h-4 w-4" /> {sending ? "Sending…" : "Send Reply"}
              </PrimaryBtn>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
