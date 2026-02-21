# ModuCal - Modular Calendar Application

A revolutionary calendar app for people with flexible routines. Unlike traditional calendars, ModuCal treats recurring events as modular units that can be "unplugged" from specific dates and stored in a Reservoir without losing the underlying schedule data.

## Core Features

### 1. Flexible Routine Management
- Create recurring events with simple presets: Daily, Weekly, Monthly, Yearly
- Events generate instances automatically for the next 3 months
- Non-destructive editing: removing a slot doesn't affect other occurrences

### 2. The Reservoir (Storage)
- Unplug any recurring event instance to move it to the Reservoir
- All metadata preserved: title, duration, notes, color
- Desktop sidebar + Mobile drawer for easy access
- Reschedule items back onto the calendar with a date/time picker

### 3. Event States
- **Active**: Currently scheduled on the calendar
- **Stashed**: In the Reservoir, waiting to be rescheduled
- **Completed**: Archived instances no longer visible in active calendar

### 4. Intuitive Interactions
- **Hover to Unplug**: Hover over any event to reveal the unplug button
- **Drag & Reschedule**: Pick items from the Reservoir and assign new dates
- **Color Coding**: Visual organization with customizable event colors
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Supabase project (free tier works)

### Installation

1. Clone the repository and install dependencies:
```bash
pnpm install
```

2. Set up environment variables in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

3. Run the development server:
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### First Steps
1. Sign up or log in with your email
2. Click "Event" to create your first recurring event
3. Hover over an event and click the X to move it to the Reservoir
4. In the Reservoir (sidebar or drawer), click "Reschedule" to pick a new date

## Architecture

### Database Schema
- **events**: Core recurring event definitions
- **event_instances**: Specific occurrences of recurring events
- **reservoir_items**: Stashed instances awaiting rescheduling

### State Management
- React Context API for global calendar state
- Supabase real-time subscriptions for multi-user sync
- Client-side rendering with SSR-compatible patterns

### Components
- **CalendarLayout**: Main container with header, grid, and reservoir
- **CalendarMonthView**: Grid-based month view
- **CalendarWeekView**: Week view with daily columns
- **EventCard**: Individual event with hover actions
- **Reservoir**: Sidebar/drawer for stashed items
- **EventModal**: Create new recurring events
- **RescheduleModal**: Pick new dates for reservoir items

## API Routes

- `GET/POST /api/events`: Event CRUD operations
- `GET/PATCH /api/event-instances`: Instance management
- `GET/POST/DELETE /api/reservoir-items`: Reservoir operations

## Design System

- **Colors**: Blue primary (#3b82f6), neutral grayscale, with accent colors for visual hierarchy
- **Typography**: Geist font family, clear hierarchy with 2-level system
- **Layout**: Flexbox-first responsive design, 7-column grid for calendar

## MVP Features Included

✅ Simple recurring event creation (daily, weekly, monthly, yearly)
✅ Month and week calendar views
✅ Non-destructive event unplugging
✅ Reservoir with reschedule functionality
✅ Responsive mobile/tablet/desktop layout
✅ User authentication with Supabase
✅ Event color customization
✅ Real-time state sync

## Future Enhancements

- [ ] Tagging and filtering system
- [ ] Event notes and descriptions in calendar view
- [ ] Drag-and-drop reinsertion (currently modal-based)
- [ ] Completed event archive with statistics
- [ ] Recurring event exception handling
- [ ] Calendar sharing and collaboration
- [ ] Dark mode toggle
- [ ] Integration with Google Calendar/Outlook

## Deployment

Deploy to Vercel with one click:
1. Push to GitHub
2. Connect repo to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

## Support

For issues, feature requests, or questions, please open an issue in the repository.

---

Built with Next.js 16, React 19, Supabase, and Tailwind CSS.
