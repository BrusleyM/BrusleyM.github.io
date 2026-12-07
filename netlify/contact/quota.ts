const hour = 60 * 60 * 1000;

export const quotaLimits = {
  emailsPerDay: 40,
  confirmationsPerDay: 20,
  submissionsPerClient: 5,
  clientWindowMs: 24 * hour,
  recipientCooldownMs: 24 * hour,
};

export type Usage = {
  day: string;
  emails: number;
  confirmations: number;
  recipients: Record<string, number>;
  clients: Record<string, number[]>;
};

export type Requester = { client: string; recipient: string };

export type Reservation = { allowed: false } | { allowed: true; sendConfirmation: boolean; usage: Usage };

function usageAt(previous: Usage | null, now: number): Usage {
  const day = new Date(now).toISOString().slice(0, 10);
  const isRecent = (time: number, window: number) => now - time < window;
  const recipients = Object.entries(previous?.recipients ?? {}).filter(([, time]) => isRecent(time, quotaLimits.recipientCooldownMs));
  const clients = Object.entries(previous?.clients ?? {})
    .map(([client, times]) => [client, times.filter((time) => isRecent(time, quotaLimits.clientWindowMs))] as const)
    .filter(([, times]) => times.length);
  const sameDay = previous?.day === day;
  return {
    day,
    emails: sameDay ? previous.emails : 0,
    confirmations: sameDay ? previous.confirmations : 0,
    recipients: Object.fromEntries(recipients),
    clients: Object.fromEntries(clients),
  };
}

export function reserveQuota(previous: Usage | null, { client, recipient }: Requester, now: number): Reservation {
  const usage = usageAt(previous, now);
  const earlier = usage.clients[client] ?? [];
  const remaining = quotaLimits.emailsPerDay - usage.emails;
  if (earlier.length >= quotaLimits.submissionsPerClient || remaining < 1) return { allowed: false };

  const sendConfirmation =
    remaining >= 2 && usage.confirmations < quotaLimits.confirmationsPerDay && !(recipient in usage.recipients);

  return {
    allowed: true,
    sendConfirmation,
    usage: {
      day: usage.day,
      emails: usage.emails + (sendConfirmation ? 2 : 1),
      confirmations: usage.confirmations + (sendConfirmation ? 1 : 0),
      recipients: sendConfirmation ? { ...usage.recipients, [recipient]: now } : usage.recipients,
      clients: { ...usage.clients, [client]: [...earlier, now] },
    },
  };
}
