const express = require('express')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const fs = require('fs').promises
const Tesseract = require('tesseract.js')
const pdf = require('pdf-parse')
const sharp = require('sharp')
const { format, parse } = require('date-fns')

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// File upload configuration
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads')
    await fs.mkdir(uploadDir, { recursive: true })
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  }
})

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf']
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'), false)
    }
  }
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// Process files endpoint
app.post('/api/process-files', upload.array('files', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'No files uploaded' 
      })
    }

    const results = []
    
    for (const file of req.files) {
      try {
        let extractedText = ''
        
        if (file.mimetype === 'application/pdf') {
          // Process PDF
          const dataBuffer = await fs.readFile(file.path)
          const data = await pdf(dataBuffer)
          extractedText = data.text
        } else {
          // Process image
          // Convert to optimal format for OCR
          const processedImage = await sharp(file.path)
            .greyscale()
            .normalize()
            .toBuffer()
          
          // Perform OCR
          const ocrResult = await Tesseract.recognize(
            processedImage,
            'eng',
            {
              logger: m => console.log(m)
            }
          )
          extractedText = ocrResult.data.text
        }
        
        // Extract hours from text
        const workEntries = extractHoursFromText(extractedText, file.originalname)
        
        results.push({
          filename: file.originalname,
          extractedText: extractedText,
          workEntries: workEntries
        })
        
        // Clean up uploaded file
        await fs.unlink(file.path)
        
      } catch (error) {
        console.error(`Error processing file ${file.originalname}:`, error)
        results.push({
          filename: file.originalname,
          error: error.message,
          workEntries: []
        })
      }
    }

    // Aggregate data by month
    const monthlyData = aggregateByMonth(results)
    
    res.json({
      success: true,
      data: monthlyData,
      processedFiles: results.length,
      totalEntries: results.reduce((sum, result) => sum + result.workEntries.length, 0)
    })

  } catch (error) {
    console.error('Error processing files:', error)
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    })
  }
})

// Function to extract hours from OCR text
function extractHoursFromText(text, filename) {
  const entries = []
  const lines = text.split('\n').filter(line => line.trim())
  
  // Common patterns for date and hours
  const datePatterns = [
    /(\d{1,2}\/\d{1,2}\/\d{2,4})/g,
    /(\d{1,2}-\d{1,2}-\d{2,4})/g,
    /(\d{4}-\d{2}-\d{2})/g,
    /(\w+\s+\d{1,2},?\s+\d{4})/g
  ]
  
  const hourPatterns = [
    /(\d+\.?\d*)\s*(?:hours?|hrs?|h)/gi,
    /(\d+\.?\d*)\s*(?:total|worked)/gi,
    /(?:total|hours?)[:\s]+(\d+\.?\d*)/gi
  ]
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    
    // Try to find dates and hours in each line
    let foundDate = null
    let foundHours = null
    
    // Look for date
    for (const pattern of datePatterns) {
      const match = line.match(pattern)
      if (match) {
        foundDate = parseDate(match[0])
        break
      }
    }
    
    // Look for hours
    for (const pattern of hourPatterns) {
      const match = line.match(pattern)
      if (match) {
        const hours = parseFloat(match[1])
        if (hours > 0 && hours <= 24) {
          foundHours = hours
          break
        }
      }
    }
    
    // If we found both date and hours, create an entry
    if (foundDate && foundHours) {
      const regularHours = Math.min(foundHours, 8)
      const overtimeHours = Math.max(0, foundHours - 8)
      
      entries.push({
        id: `${filename}-${i}`,
        date: foundDate,
        hoursWorked: foundHours,
        regularHours: regularHours,
        overtimeHours: overtimeHours,
        notes: `Extracted from ${filename}`
      })
    }
  }
  
  // If no entries found with patterns, try a more aggressive approach
  if (entries.length === 0) {
    // Look for any numbers that could be hours
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const numbers = line.match(/\d+\.?\d*/g)
      
      if (numbers) {
        for (const num of numbers) {
          const value = parseFloat(num)
          if (value > 0 && value <= 24 && value !== 2023 && value !== 2024) {
            // Try to find a nearby date
            const prevLines = lines.slice(Math.max(0, i - 3), i)
            const nextLines = lines.slice(i + 1, Math.min(lines.length, i + 4))
            const context = [...prevLines, ...nextLines].join(' ')
            
            let entryDate = null
            for (const pattern of datePatterns) {
              const match = context.match(pattern)
              if (match) {
                entryDate = parseDate(match[0])
                break
              }
            }
            
            if (entryDate) {
              const regularHours = Math.min(value, 8)
              const overtimeHours = Math.max(0, value - 8)
              
              entries.push({
                id: `${filename}-${i}-${value}`,
                date: entryDate,
                hoursWorked: value,
                regularHours: regularHours,
                overtimeHours: overtimeHours,
                notes: `Extracted from ${filename} (line ${i + 1})`
              })
            }
          }
        }
      }
    }
  }
  
  return entries
}

// Parse various date formats
function parseDate(dateStr) {
  try {
    // Try different date formats
    const formats = [
      'MM/dd/yyyy',
      'MM-dd-yyyy',
      'yyyy-MM-dd',
      'MMM dd, yyyy',
      'MMMM dd, yyyy'
    ]
    
    // Clean up the date string
    let cleanDate = dateStr.replace(/,/g, '').trim()
    
    // Try to parse with date-fns
    for (const formatStr of formats) {
      try {
        const parsed = parse(cleanDate, formatStr, new Date())
        if (!isNaN(parsed.getTime())) {
          return format(parsed, 'yyyy-MM-dd')
        }
      } catch (e) {
        // Continue to next format
      }
    }
    
    // If all else fails, try native Date parsing
    const nativeDate = new Date(cleanDate)
    if (!isNaN(nativeDate.getTime())) {
      return format(nativeDate, 'yyyy-MM-dd')
    }
    
    return null
  } catch (error) {
    console.error('Error parsing date:', dateStr, error)
    return null
  }
}

// Aggregate entries by month
function aggregateByMonth(results) {
  const monthlyMap = new Map()
  
  results.forEach(result => {
    result.workEntries.forEach(entry => {
      const date = new Date(entry.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = format(date, 'MMMM')
      
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, {
          id: monthKey,
          month: monthName,
          year: date.getFullYear(),
          totalHours: 0,
          regularHours: 0,
          overtimeHours: 0,
          entries: []
        })
      }
      
      const monthData = monthlyMap.get(monthKey)
      monthData.totalHours += entry.hoursWorked
      monthData.regularHours += entry.regularHours
      monthData.overtimeHours += entry.overtimeHours
      monthData.entries.push(entry)
    })
  })
  
  // Convert to array and sort by date
  return Array.from(monthlyMap.values())
    .sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year
      return new Date(`1 ${a.month} ${a.year}`) - new Date(`1 ${b.month} ${b.year}`)
    })
}

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error)
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})