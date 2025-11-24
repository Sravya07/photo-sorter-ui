# Photo Sorter UI

A modern React frontend for the Photo Sorter API, built with TypeScript and Vite.

## Features

- **Dashboard** - Overview of your photo library with quick stats
- **Scan** - Scan folders to add photos, with real-time progress tracking
- **Browse** - View photos organized by year and month
- **Duplicates** - Review and manage duplicate photo groups
- **Organize** - Sort photos into Year/Month folder structure

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and builds
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons

## Prerequisites

- Node.js 20.19+ or 22.12+
- Photo Sorter API running on http://localhost:8000

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Configuration

The API URL defaults to `http://localhost:8000`. To change it, create a `.env` file:

```env
VITE_API_URL=http://your-api-host:8000
```

## Development

```bash
# Start the API server (from click_sort directory)
cd ../click_sort
uvicorn app.main:app --reload --port 8000

# Start the UI development server (from this directory)
npm run dev
```

The UI will be available at http://localhost:5173

## Pages

### Dashboard (`/`)
Shows overall statistics:
- Total photos scanned
- Number of favorites
- Organized files count
- Pending duplicate groups
- Year range of photos

### Scan (`/scan`)
- Enter a folder path to scan
- Toggle subfolder inclusion
- Real-time progress bar during scanning
- View recent scan sessions

### Browse (`/browse`)
- Filter photos by year
- Filter by month within a year
- Click on photos to view details
- See favorites marked with heart icon

### Duplicates (`/duplicates`)
- Adjust similarity threshold (1-30)
- Navigate through duplicate groups
- Select files and choose action:
  - **Keep All** - Mark as reviewed
  - **Delete** - Move to trash (keep one)
  - **Favorite** - Add to favorites folder
  - **Skip** - Decide later

### Organize (`/organize`)
- Preview file movements before organizing
- Organize photos into Year/Month structure
- View results after organization

## Project Structure

```
photo-sorter-ui/
├── src/
│   ├── components/
│   │   └── Layout.tsx      # App layout with sidebar
│   ├── pages/
│   │   ├── Dashboard.tsx   # Home/stats page
│   │   ├── Scan.tsx        # Folder scanning
│   │   ├── Browse.tsx      # Photo browser
│   │   ├── Duplicates.tsx  # Duplicate management
│   │   └── Organize.tsx    # Photo organization
│   ├── services/
│   │   └── api.ts          # API client
│   ├── types/
│   │   └── index.ts        # TypeScript types
│   ├── App.tsx             # Root component
│   ├── App.css             # Global styles
│   └── main.tsx            # Entry point
├── package.json
└── README.md
```

## Styling

The app uses a dark theme with CSS custom properties. Main colors:
- Primary: `#3b82f6` (blue)
- Success: `#22c55e` (green)
- Danger: `#ef4444` (red)
- Favorite: `#ec4899` (pink)

## License

MIT License
