import {format, isValid, parseISO} from 'date-fns';

export function toSpringLocalDateTime(datetimeLocalValue: string): string {
    if (!datetimeLocalValue) return '';

    const parsedDate = parseISO(datetimeLocalValue);
    if (!isValid(parsedDate)) return datetimeLocalValue;

    // Formats "2026-12-23T10:30" -> "2026-12-23T10:30:00"
    return format(parsedDate, "yyyy-MM-dd'T'HH:mm:ss");
}

export function formatEventDateTime(isoString: string): string {
    if (!isoString) return '';

    const date = parseISO(isoString);
    if (!isValid(date)) return isoString;

    // Produces e.g., "23 Dec 2026, 10:30 am" (matches en-IN medium/short style)
    return format(date, 'dd MMM yyyy, h:mm a');
}

export function toDatetimeLocalInput(isoString: string): string {
    if (!isoString) return '';

    const date = parseISO(isoString);
    if (!isValid(date)) return '';

    // Formats "2026-12-23T10:30:00" -> "2026-12-23T10:30" for <input type="datetime-local">
    return format(date, "yyyy-MM-dd'T'HH:mm");
}
