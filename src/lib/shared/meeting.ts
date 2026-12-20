import { DateTime } from "luxon";
export function meeting(value: string, zone: string) {
  const date = DateTime.fromISO(value, { zone });
  return date.isValid &&
    date.toFormat("yyyy-MM-dd'T'HH:mm") === value &&
    date.getPossibleOffsets().length === 1
    ? date.toJSDate()
    : null;
}
export function local(date: Date, zone: string) {
  return DateTime.fromJSDate(date, { zone }).toFormat("yyyy-MM-dd'T'HH:mm");
}

export function futureMeeting(
  date: string,
  time: string,
  zone: string,
  now = Date.now(),
) {
  const chosen = meeting(date + "T" + time, zone);
  return chosen && chosen.getTime() > now ? chosen : null;
}
