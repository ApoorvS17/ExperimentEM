# Testing Guide - Event Manager Updates

## Quick Test Checklist

### 1. Login
- [ ] Navigate to `/login`
- [ ] Enter username: `admin`, password: `admin123`
- [ ] Verify successful login and redirect to home

### 2. Add Attendees Tab
- [ ] Click on "Add Attendees" in workflow
- [ ] Verify count badge shows total attendees (e.g., "5")
- [ ] Check attendees table has only: Name, Email, Company columns
- [ ] Verify "Type" column is removed

### 3. Prepare Invitations
- [ ] Click on "Prepare Invitations" workflow
- [ ] Fill in email subject and body
- [ ] Optionally attach a file
- [ ] Click "Save Template"
- [ ] Verify success message

### 4. Send Invitations
- [ ] Click on "Send Invitations" workflow
- [ ] Verify count badge shows "X/Y" (sent/total)
- [ ] See list of all attendees
- [ ] Click "Send" button next to an attendee
- [ ] Verify status changes to "Sent"
- [ ] Verify button becomes disabled after sending

### 5. Registration Approvals
- [ ] Click on "Registration Approvals" workflow
- [ ] Verify grey background strip for "Pending Approvals" section
- [ ] See pending attendees in top table
- [ ] Click "Approve" on an attendee
- [ ] Verify attendee moves to "Approved Attendees" table below

### 6. Seating & Zones
- [ ] Click on "Seating & Zones" workflow
- [ ] Select structure type from dropdown (Table/Zone/Row)
- [ ] Click "Assign" button for an approved attendee
- [ ] In popup dialog:
  - [ ] Select Seating Type (Mobile/Seated/Standing)
  - [ ] Enter Table/Zone/Row number
  - [ ] Enter Seat Number
  - [ ] Click "Assign"
- [ ] Verify "Current Zone" column updates
- [ ] Click "Bulk Assign Zone" button
- [ ] Verify CSV file downloads
- [ ] Verify button changes to "Upload"

### 7. Publish E-Pass
- [ ] Click on "Publish E-Pass" workflow
- [ ] See list of approved attendees with seating assigned
- [ ] Click "View E-Pass" button
- [ ] Verify E-Pass modal shows:
  - [ ] Photo (circular, centered)
  - [ ] Name
  - [ ] Organization
  - [ ] Designation
  - [ ] Seat and Zone

### 8. Schedule
- [ ] Click on "Schedule" workflow
- [ ] Verify rows auto-generated for each event day
- [ ] Each row shows pre-populated date
- [ ] Fill in Title, Start Time, End Time for a day
- [ ] Click "Add"
- [ ] Verify schedule item appears below the input

### 9. Event Layout
- [ ] Click on "Event Layout" workflow
- [ ] Verify "Upload" button in top right
- [ ] Click "Upload" and select an image file
- [ ] Verify image displays in viewer below
- [ ] Verify blank state before upload

### 10. Safety Guidelines
- [ ] Click on "Safety Guidelines" workflow
- [ ] Enter guideline text in textarea
- [ ] Click "Add as Do" button
- [ ] Verify guideline appears in green "Do's" card
- [ ] Enter another guideline
- [ ] Click "Add as Don't" button
- [ ] Verify guideline appears in red "Don'ts" card

### 11. Attendance Management
- [ ] Click on "Results" workflow
- [ ] Click on "Attendance Mgt" tab
- [ ] Verify table shows columns:
  - [ ] Name
  - [ ] Email
  - [ ] Organization
  - [ ] Designation
  - [ ] Scan Time
- [ ] (Note: Will be empty until attendees scan in)

## Common Issues & Solutions

### Issue: Database schema not updated
**Solution:** Run `npm run db:push` to apply schema changes

### Issue: Count badges not showing
**Solution:** Refresh the page after adding attendees

### Issue: File upload not working
**Solution:** Check browser console for errors, ensure file size is reasonable

### Issue: Template not loading in Send Invitations
**Solution:** Make sure you saved a template in Prepare Invitations first

### Issue: E-Pass not showing attendees
**Solution:** Ensure attendees are both approved AND have seating assigned

## Test Data Setup

To fully test all features, you need:
1. At least 3-5 attendees added
2. Some attendees approved
3. Approved attendees with seating assigned
4. An event with multiple days (e.g., Apr 1-4)
5. Some safety guidelines added

## Browser Compatibility

Tested on:
- Chrome/Edge (Recommended)
- Firefox
- Safari

## Performance Notes

- File uploads are base64 encoded (keep files under 5MB)
- CSV downloads are client-side generated
- All operations are real-time (no polling needed)
