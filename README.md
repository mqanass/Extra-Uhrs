<<<<<<< HEAD
# Extra-Uhrs
This repository contains the projects and exercises I am working on as part of my React course. As I progress through the course, I will be uploading my work here to keep track of my learning.
=======
# ExtraHour Tracker

A modern, full-stack web application that automatically calculates overtime hours using AI-powered OCR processing of timesheet screenshots and PDFs.

## Features

- 📸 **OCR-Powered File Processing**: Upload screenshots or PDFs of timesheets for automatic text extraction
- 📊 **Smart Dashboard**: Visualize your working hours with interactive charts and summaries
- 🤖 **AI Insights**: Get intelligent recommendations based on your work patterns
- ✏️ **Manual Editing**: Correct or add entries if OCR misses something
- 📈 **Monthly Breakdown**: Detailed view of each month's hours, regular time, and overtime
- 📄 **Export Reports**: Download PDF or CSV reports for record-keeping
- 🎨 **Modern UI**: Clean, responsive design built with TailwindCSS

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **TailwindCSS** - Utility-first CSS framework
- **Recharts** - Data visualization charts
- **React Hook Form** - Form handling and validation
- **Axios** - HTTP client for API requests

### Backend
- **Express.js** - Node.js web framework
- **Tesseract.js** - OCR engine for text extraction
- **Multer** - File upload handling
- **Sharp** - Image processing
- **PDF-parse** - PDF text extraction

## Project Structure

```
extrahour-tracker/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── FileUpload.tsx     # File upload component
│   ├── Dashboard.tsx      # Main dashboard
│   ├── MonthlySummary.tsx # Monthly breakdown
│   ├── HoursChart.tsx     # Data visualization
│   ├── AISummary.tsx      # AI insights
│   ├── ExportButtons.tsx  # Export functionality
│   └── EditHoursModal.tsx # Manual editing modal
├── types/                 # TypeScript type definitions
│   └── workData.ts        # Data structure types
├── server/                # Express.js backend
│   ├── server.js          # Main server file
│   ├── package.json       # Server dependencies
│   └── .env.example       # Environment variables example
├── package.json           # Frontend dependencies
├── next.config.js         # Next.js configuration
├── tailwind.config.js     # TailwindCSS configuration
└── README.md              # This file
```

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd extrahour-tracker
```

### 2. Install Frontend Dependencies
```bash
npm install
```

### 3. Setup Backend Server
```bash
cd server
npm install
```

### 4. Configure Environment Variables

#### Frontend (.env.local)
```bash
cp .env.local.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

#### Backend (server/.env)
```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### 5. Run the Application

#### Start Backend Server
```bash
cd server
npm run dev
```

#### Start Frontend (in a new terminal)
```bash
cd extrahour-tracker
npm run dev
```

### 6. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Usage Guide

### 1. Upload Timesheets
- Click "Upload Your Timesheets" or drag & drop files
- Supported formats: PNG, JPEG, PDF (up to 10 files, 10MB each)
- The system will automatically process and extract working hours

### 2. Review Extracted Data
- View the dashboard with monthly summaries
- Check the AI insights for work pattern analysis
- Expand monthly details to see individual entries

### 3. Edit Entries (if needed)
- Click the pencil icon on any entry to edit
- Add new entries using the "Add Entry" button
- Manually adjust hours, dates, and notes

### 4. Export Reports
- Download PDF reports for formal documentation
- Export CSV data for spreadsheet analysis
- Reports include all entries and summaries

## OCR Processing

The system uses Tesseract.js for OCR processing and includes smart pattern recognition for:

- **Date Formats**: MM/DD/YYYY, MM-DD-YYYY, YYYY-MM-DD, Month DD, YYYY
- **Hour Formats**: Decimal hours (8.5), whole hours (8), with various labels
- **Context Recognition**: Identifies date-hour pairs even when not on the same line

### Supported Timesheet Formats
The OCR works best with clear, well-structured timesheets including:
- Digital timesheets (PDF exports)
- Clear photo scans of paper timesheets
- Screenshots of time tracking software
- Mobile photos with good lighting and focus

## Deployment

### Deploy Frontend to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically

### Deploy Backend to Render

1. Create a new Web Service on Render
2. Connect your repository
3. Set build command: `cd server && npm install`
4. Set start command: `cd server && npm start`
5. Configure environment variables
6. Deploy

### Environment Variables for Production

#### Frontend (Vercel)
```env
NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com
```

#### Backend (Render)
```env
PORT=10000
NODE_ENV=production
CORS_ORIGIN=https://your-frontend-url.vercel.app
```

## API Endpoints

### POST /api/process-files
Process uploaded timesheet files and extract working hours.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: FormData with 'files' field containing uploaded files

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "2024-01",
      "month": "January",
      "year": 2024,
      "totalHours": 185.5,
      "regularHours": 160,
      "overtimeHours": 25.5,
      "entries": [
        {
          "id": "file-1",
          "date": "2024-01-15",
          "hoursWorked": 9.5,
          "regularHours": 8,
          "overtimeHours": 1.5,
          "notes": "Extracted from timesheet.png"
        }
      ]
    }
  ]
}
```

## Troubleshooting

### Common Issues

1. **OCR Not Extracting Data**
   - Ensure timesheets are clear and well-lit
   - Try converting PDFs to images for better results
   - Use higher resolution images (300 DPI recommended)

2. **File Upload Errors**
   - Check file size limits (10MB per file)
   - Verify file format (PNG, JPEG, PDF only)
   - Ensure server has sufficient disk space

3. **CORS Issues**
   - Verify CORS_ORIGIN in backend .env matches frontend URL
   - Check that both servers are running
   - Ensure API URL in frontend .env.local is correct

4. **Memory Issues**
   - For large files, consider increasing Node.js memory limit
   - Process fewer files at once
   - Use optimized images instead of raw photos

### Development Tips

- Use browser developer tools to monitor network requests
- Check console logs for both frontend and backend
- Test with sample timesheets first
- Use Postman to test API endpoints directly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please:
1. Check existing GitHub issues
2. Create a new issue with detailed description
3. Include screenshots and error logs when possible

---

Built with ❤️ using Next.js, Express.js, and Tesseract.js
>>>>>>> 829c620 (Initial commit)
