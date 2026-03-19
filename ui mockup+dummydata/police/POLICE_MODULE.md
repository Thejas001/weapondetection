# SentinelAI - Police Module

A comprehensive law enforcement dashboard for the AI-Based Weapon Detection System, providing real-time threat monitoring, alert management, and incident reporting.

## Features

### 1. **Police Authentication**
- Login/logout system for authorized police users
- Role-based access control (Police, Admin, User)
- Session-based authentication
- Secure redirect to Police Dashboard

### 2. **Police Dashboard**
- **Summary Cards**: Quick overview of active alerts, high-threat incidents, and total incidents
- **Quick Actions**: Fast access to alerts, live monitoring, reports, and history
- **Recent Activity**: Live feed of latest weapon detections with severity levels
- **System Status**: Real-time monitoring of camera network, AI processing, detection engine, and network health
- **Interactive Alert Details**: Click on alerts to view full details in modal

### 3. **Alert Monitoring**
- **Real-time Alert Feed**: View all incoming alerts from connected cameras
- **Rich Alert Information**:
  - Weapon type (Gun/Knife)
  - Location and camera ID
  - Confidence score
  - Threat level (High/Medium/Low)
  - Timestamp
- **Status Flow**: Pending → Acknowledged → Action Taken
- **Search & Filter**: Filter by status, threat level, and search by location or weapon type
- **Alert Actions**: Acknowledge alerts and mark as "Action Taken"
- **Color-Coded Display**: High-risk alerts highlighted in red

### 4. **Live Monitoring**
- **Multi-Camera Support**: Select and view any connected camera
- **Live Feed Display**: Real-time camera feeds with resolution and FPS info
- **Camera List**: Quick access to all available cameras with status indicators
- **Grid View**: Overview of all cameras simultaneously
- **Camera Metadata**: Location, resolution, frame rate, and last alert time
- **Read-Only Access**: No control capabilities for police users (admin-only feature)

### 5. **Evidence Visualization**
- **Captured Images**: View detection frames with bounding boxes
- **Detection Details**: Display confidence scores and weapon type
- **Historical Evidence**: Access past incident images
- **Download Capability**: Export evidence for investigations

### 6. **Alert Handling**
- **Status Management**: 
  - Pending: Initial detection state
  - Acknowledged: Officer has reviewed the alert
  - Action Taken: Incident handled or determined false alarm
- **Persistent Alerts**: Alerts remain visible until action is taken
- **Batch Actions**: Quick buttons for acknowledgment and action marking
- **Confirmation Dialogs**: Safety prompts for critical actions

### 7. **Incident Reports**
- **Report Generation**: Create comprehensive incident reports from alerts
- **Report Contents**:
  - Detection image with bounding boxes
  - Time and location of incident
  - Weapon type and threat assessment
  - Detection confidence score
- **Report Management**:
  - Download reports as files
  - Share with higher authorities
  - Multiple report status options (Reported, Shared, Archived)
- **Quick Preview**: Card view with key details

### 8. **Detection History**
- **Past Incidents**: View all historical detections with full details
- **Advanced Filtering**:
  - Search by location, weapon type, or camera
  - Filter by date range
  - Sort by threat level
- **Evidence Access**: View original detection images
- **Statistics**: Summary counts of detected weapons and threat levels
- **Detailed Records**: Click any record to view comprehensive incident details

### 9. **Navigation**
- **Persistent Sidebar**: Always-visible navigation with:
  - Dashboard (home)
  - Alerts (with notification badge)
  - Live Monitoring
  - Reports
  - History
- **Top Navigation Bar**: User info, logout, and notification alerts
- **Mobile Responsive**: Collapsible sidebar for mobile devices
- **Active State Indicators**: Current page highlighted in navigation

### 10. **Notifications**
- **Visual Indicators**: Red notification badges on new alerts
- **Real-time Updates**: Dashboard shows latest threat information
- **Alert Bell**: Icon in top navigation with active indicator
- **Sound Alert Support**: Ready for audio notifications (extensible)

## User Interface

### Color Scheme
- **Dark Theme**: Professional dark background for extended viewing
- **Accent Colors**:
  - Blue: Primary actions and information
  - Red: High-threat and pending alerts
  - Orange: Medium threats and warnings
  - Green: Successful actions and online status
  - Purple: Reports and archived items

### Layout
- **Sidebar Navigation**: Fixed left sidebar with logo and navigation items
- **Main Content Area**: Scrollable main panel with detailed information
- **Responsive Design**: Mobile-first approach with responsive grid layouts
- **Dark Mode**: Optimized for low-light law enforcement environments

## Getting Started

### Login
1. Navigate to the application
2. Select **Police** role
3. Enter any email and password (demo mode)
4. Click **Sign In**

### Using the Dashboard
- **View Alerts**: Click "View Alerts" card or navigate to Alerts in sidebar
- **Monitor Cameras**: Click "Live Monitoring" to access camera feeds
- **Generate Reports**: Create and manage incident reports
- **Review History**: Access historical data for investigations

## Security Features

- **Role-Based Access**: Only authenticated police users can access the police module
- **Session Management**: Secure session storage with logout functionality
- **Read-Only Monitoring**: Police users cannot control camera systems
- **Audit Trail**: All actions are tracked in the history
- **Status Workflow**: Ensures proper incident handling procedures

## Technical Details

### Built With
- **Next.js 16**: React framework with App Router
- **Tailwind CSS 4**: Modern utility-first styling
- **shadcn/ui**: High-quality component library
- **Lucide React**: Icon library
- **TypeScript**: Type-safe development

### File Structure
```
app/
├── page.tsx                 # Login page
└── police/
    ├── layout.tsx          # Police module layout with sidebar
    ├── dashboard/
    │   └── page.tsx        # Main dashboard
    ├── alerts/
    │   └── page.tsx        # Alert monitoring
    ├── live-monitoring/
    │   └── page.tsx        # Camera feed viewer
    ├── reports/
    │   └── page.tsx        # Incident reports
    └── history/
        └── page.tsx        # Detection history
```

## Future Enhancements

- Real-time WebSocket integration for live alerts
- Audio alerts for critical detections
- Advanced filtering and searching capabilities
- Multi-language support
- Export reports in multiple formats (PDF, CSV)
- Integration with external dispatch systems
- Mobile application
- Map-based threat visualization
- Predictive threat analysis

## Demo Data

The application includes mock data for demonstration purposes:
- 6 sample cameras with various statuses
- Multiple alert records with different threat levels
- Historical detection records
- Pre-generated incident reports

To use with real data, replace the mock data arrays with actual API calls or database queries.

---

**Developed for SentinelAI - AI-Based Weapon Detection System**
