"use client";

import { FormEvent, useState } from "react";

import { requestBrowserPushToken } from "@/lib/firebase";
import { saveEmailReminder, savePushToken } from "@/lib/api";

type ReminderSettingsProps = {
  token: string;
  defaultEmail: string;
};

export function ReminderSettings({ token, defaultEmail }: ReminderSettingsProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [preferredHour, setPreferredHour] = useState(20);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [pushBusy, setPushBusy] = useState(false);

  const onEnablePush = async () => {
    setStatusMessage(null);
    setPushBusy(true);

    try {
      const browserToken = await requestBrowserPushToken();
      await savePushToken(token, browserToken);
      setStatusMessage("Push reminders enabled: Your English journey continues today.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to enable push reminders";
      setStatusMessage(message);
    } finally {
      setPushBusy(false);
    }
  };

  const onSaveEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    try {
      await saveEmailReminder(token, email, emailEnabled, preferredHour);
      setStatusMessage("Email reminder preference saved.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save email reminder";
      setStatusMessage(message);
    }
  };

  return (
    <section className="panel-shell space-y-5 rounded-[2rem] p-5">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-skyglass-700/55">Retention layer</p>
        <h2 className="mt-2 font-serif text-2xl text-skyglass-700">Daily Reminder Settings</h2>
        <p className="mt-2 text-sm leading-7 text-skyglass-700/78">
          Stay consistent with browser prompts and a daily email rhythm that matches your local routine.
        </p>
      </div>

      <button
        type="button"
        onClick={onEnablePush}
        disabled={pushBusy}
        className="rounded-full bg-[linear-gradient(135deg,#2f5c7d_0%,#6ea7ce_100%)] px-4 py-2.5 text-sm text-white transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pushBusy ? "Enabling Push..." : "Enable Browser Push Reminder"}
      </button>

      <form onSubmit={onSaveEmail} className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-skyglass-700 sm:col-span-2">
          Reminder Email
          <input
            required
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="rounded-2xl border border-skyglass-300/55 bg-white/80 px-4 py-3 outline-none transition focus:border-skyglass-500"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-skyglass-700">
          Preferred Hour (0-23)
          <input
            required
            min={0}
            max={23}
            type="number"
            value={preferredHour}
            onChange={(event) => setPreferredHour(Number(event.target.value))}
            className="rounded-2xl border border-skyglass-300/55 bg-white/80 px-4 py-3 outline-none transition focus:border-skyglass-500"
          />
        </label>

        <label className="flex items-center gap-3 rounded-2xl border border-skyglass-200/70 bg-white/68 px-4 py-3 text-sm text-skyglass-700">
          <input
            type="checkbox"
            checked={emailEnabled}
            onChange={(event) => setEmailEnabled(event.target.checked)}
            className="h-4 w-4 rounded border-skyglass-300"
          />
          Enable email reminders
        </label>

        <button
          type="submit"
          className="rounded-full border border-moss-700 px-4 py-2.5 text-sm text-moss-700 transition hover:bg-moss-100 sm:col-span-2"
        >
          Save Email Preference
        </button>
      </form>

      {statusMessage ? <p className="text-sm text-moss-700">{statusMessage}</p> : null}
    </section>
  );
}
