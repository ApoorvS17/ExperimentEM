# Workflow Badge System

## Overview
The workflow sidebar now displays dynamic count badges next to certain workflow phases to provide at-a-glance metrics.

## Badge Types

### 1. Add Attendees Badge
**Display:** Single number (e.g., "5")
**Shows:** Total number of attendees added to the event
**Color:** Primary color badge
**Updates:** Real-time when attendees are added

### 2. Send Invitations Badge
**Display:** Fraction format (e.g., "3/10")
**Shows:** Number of invitations sent / Total attendees
**Color:** Primary color badge
**Updates:** Real-time when invitations are sent

## Implementation Details

### Data Flow
```
EventDetail Component
  ↓
useEventAttendees(eventId) hook
  ↓
Calculate counts:
  - totalAttendees = attendees.length
  - invitedCount = attendees.filter(a => a.invitedStatus === 'Sent').length
  ↓
Pass to workflows array
  ↓
Render badges in sidebar
```

### Code Structure
```typescript
const workflows = [
  { 
    id: "attendees", 
    label: "Add Attendees", 
    icon: Users, 
    count: totalAttendees  // Shows as "5"
  },
  { 
    id: "invitations", 
    label: "Send Invitations", 
    icon: Mail, 
    count: invitedCount,   // Shows as "3/10"
    total: totalAttendees 
  },
  // ... other workflows
];
```

### Badge Rendering Logic
```typescript
{wf.count !== undefined && (
  <span className={`badge-styles`}>
    {wf.total ? `${wf.count}/${wf.total}` : wf.count}
  </span>
)}
```

## Styling

### Active Tab Badge
- Background: Semi-transparent primary foreground
- Text: Primary foreground color
- Padding: Small (px-2 py-0.5)
- Border radius: Full (rounded-full)

### Inactive Tab Badge
- Background: Primary color with 10% opacity
- Text: Primary color
- Padding: Small (px-2 py-0.5)
- Border radius: Full (rounded-full)

## Future Enhancements

Potential badges for other workflows:
- **Registration Approvals:** Show pending count (e.g., "3 pending")
- **Seating & Zones:** Show assigned/total (e.g., "7/10")
- **Publish E-Pass:** Show published count
- **Schedule:** Show number of schedule items

## Accessibility

- Badges are purely visual indicators
- Screen readers will read the full workflow label
- Color is not the only indicator (numbers are shown)
- High contrast maintained for readability

## Performance

- Counts calculated once per render
- No additional API calls needed
- Uses existing attendees data
- Minimal performance impact
