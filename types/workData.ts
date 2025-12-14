export interface WorkEntry {
  id: string
  date: string
  hoursWorked: number
  regularHours: number
  overtimeHours: number
  notes?: string
}

export interface WorkData {
  id: string
  month: string
  year: number
  totalHours: number
  regularHours: number
  overtimeHours: number
  entries: WorkEntry[]
}

export interface OcrResult {
  text: string
  confidence: number
  blocks: Array<{
    text: string
    confidence: number
    bounds: {
      x: number
      y: number
      width: number
      height: number
    }
  }>
}

export interface ProcessedFile {
  filename: string
  ocrResult: OcrResult
  extractedHours: WorkEntry[]
}