const hour = 60 * 60 * 1000;

export const quotaLimits = {
  emailsPerDay: 40,
  confirmationsPerDay: 20,
  submissionsPerClient: 5,
  clientWindowMs: 24 * hour,
  confirmationCooldownMs: 24 * hour,
};

export type Usage = {
  day: string;
  emails: number;
  confirmations: number;
  recipients: Record<string, number>;
  confirmedClients: Record<string, number>;
  clients: Record<string, number[]>;
};

export type Requester = { client: string; recipient: string };

export type Reservation = { allowed: false } | { allowed: true; sendConfirmation: boolean; usage: Usage };

const isRecordOf = (value: unknown, isEntry: (entry: unknown) => boolean) =>
  !!value && typeof value === "object" && Object.values(value).every(isEntry);

export function isUsage(value: unknown): value is Usage {
  const usage = value as Usage;
  return (
    !!usage &&
    typeof usage.day === "string" &&
    Number.isFinite(usage.emails) &&
    Number.isFinite(usage.confirmations) &&
    isRecordOf(usage.recipients, Number.isFinite) &&
    isRecordOf(usage.confirmedClients, Number.isFinite) &&
    isRecordOf(usage.clients, (times) => Array.isArray(times) && times.every(Number.isFinite))
  );
}

function usageAt(previous: Usage | null, now: number): Usage {
  const day = new Date(now).toISOString().slice(0, 10);
  const isRecent = (time: number, window: number) => now - time < window;
  const stillCooling = (confirmed: Record<string, number> = {}) =>
    Object.fromEntries(Object.entries(confirmed).filter(([, time]) => isRecent(time, quotaLimits.confirmationCooldownMs)));
  const clients = Object.entries(previous?.clients ?? {})
    .map(([client, times]) => [client, times.filter((time) => isRecent(time, quotaLimits.clientWindowMs))] as const)
    .filter(([, times]) => times.length);
  const sameDay = previous?.day === day;
  return {
    day,
    emails: sameDay ? previous.emails : 0,
    confirmations: sameDay ? previous.confirmations : 0,
    recipients: stillCooling(previous?.recipients),
    confirmedClients: stillCooling(previous?.confirmedClients),
    clients: Object.fromEntries(clients),
  };
}

export function reserveQuota(previous: Usage | null, { client, recipient }: Requester, now: number): Reservation {
  const usage = usageAt(previous, now);
  const earlier = usage.clients[client] ?? [];
  const remaining = quotaLimits.emailsPerDay - usage.emails;
  if (earlier.length >= quotaLimits.submissionsPerClient || remaining < 1) return { allowed: false };

  const sendConfirmation =
    remaining >= 2 &&
    usage.confirmations < quotaLimits.confirmationsPerDay &&
    !(recipient in usage.recipients) &&
    !(client in usage.confirmedClients);

  return {
    allowed: true,
    sendConfirmation,
    usage: {
      day: usage.day,
      emails: usage.emails + (sendConfirmation ? 2 : 1),
      confirmations: usage.confirmations + (sendConfirmation ? 1 : 0),
      recipients: sendConfirmation ? { ...usage.recipients, [recipient]: now } : usage.recipients,
      confirmedClients: sendConfirmation ? { ...usage.confirmedClients, [client]: now } : usage.confirmedClients,
      clients: { ...usage.clients, [client]: [...earlier, now] },
    },
  };
}
