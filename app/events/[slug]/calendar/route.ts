import { eventBySlug } from '@/lib/events';
import { eventCalendar } from '@/lib/calendar';

export async function GET(_request: Request, { params }: { params: Promise<{slug: string}> }) {
  const { slug } = await params;
  const event = await eventBySlug(slug);
  if (!event) return new Response('Event not found.', { status: 404 });
  return new Response(eventCalendar(event), { headers: {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': `attachment; filename="${event.slug}.ics"`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  } });
}
