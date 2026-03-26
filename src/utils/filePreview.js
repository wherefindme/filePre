import * as pdfjsLib from 'pdfjs-dist'
import mammoth from 'mammoth'
import * as XLSX from 'xlsx'

// Set PDF.js worker path - use local worker to avoid CDN issues
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`

export const filePreviewUtils = {
  // Get file type from file extension or MIME type
  getFileType(file) {
    const fileName = file.name.toLowerCase()
    const mimeType = file.type

    if (fileName.endsWith('.pdf') || mimeType === 'application/pdf') {
      return 'pdf'
    } else if (fileName.endsWith('.docx') || mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      return 'docx'
    } else if (fileName.endsWith('.xlsx') || mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
      return 'xlsx'
    } else if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || mimeType === 'image/jpeg') {
      return 'jpg'
    } else if (fileName.endsWith('.png') || mimeType === 'image/png') {
      return 'png'
    }
    return 'unsupported'
  },

  // Preview PDF file
  async previewPDF(file) {
    try {
      // For PDF files, we'll create a simple viewer that uses browser's native PDF rendering
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          const blobUrl = e.target.result
          resolve({
            type: 'html',
            content: `
              <div class="pdf-preview">
                <h3>PDF Document</h3>
                <iframe
                  src="${blobUrl}"
                  style="width: 100%; height: 600px; border: none;"
                  title="PDF Preview"
                ></iframe>
                <p style="text-align: center; margin-top: 10px;">
                  <a href="${blobUrl}" target="_blank">Open PDF in new tab</a>
                </p>
              </div>
            `,
            title: file.name
          })
        }
        reader.onerror = () => reject(new Error('Failed to read PDF file'))
        reader.readAsDataURL(file)
      })
    } catch (error) {
      throw new Error(`Failed to preview PDF: ${error.message}`)
    }
  },

  // Preview DOCX file
  async previewDOCX(file) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const result = await mammoth.convertToHtml({ arrayBuffer }, {
        styleMap: [
          "table => TABLE.table-style",
          "p[style-name='Section Title'] => h1:fresh",
          "p[style-name='Subsection Title'] => h2:fresh"
        ]
      })

      return {
        type: 'html',
        content: `
          <div class="docx-preview">
            <h3>Word Document</h3>
            <style>
              .docx-preview table {
                border-collapse: collapse;
                width: 100%;
                margin: 10px 0;
              }
              .docx-preview td, .docx-preview th {
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
              }
              .docx-preview th {
                background-color: #f5f7fa;
                font-weight: bold;
              }
              .docx-preview p {
                margin: 10px 0;
                line-height: 1.6;
              }
            </style>
            ${result.value}
          </div>
        `,
        title: file.name
      }
    } catch (error) {
      throw new Error(`Failed to preview DOCX: ${error.message}`)
    }
  },

  // Preview XLSX file
  async previewXLSX(file) {
    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(arrayBuffer, { type: 'array' })
      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]

      // Convert to HTML with better table styling
      const html = XLSX.utils.sheet_to_html(worksheet, {
        header: `
          <style>
            .xlsx-table {
              border-collapse: collapse;
              width: 100%;
              font-family: Arial, sans-serif;
              font-size: 14px;
            }
            .xlsx-table td, .xlsx-table th {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            .xlsx-table th {
              background-color: #f5f7fa;
              font-weight: bold;
              color: #303133;
            }
            .xlsx-table tr:nth-child(even) {
              background-color: #fafafa;
            }
            .xlsx-table tr:hover {
              background-color: #f0f0f0;
            }
          </style>
        `
      })

      return {
        type: 'html',
        content: `
          <div class="xlsx-preview">
            <h3>Excel Spreadsheet - ${sheetName}</h3>
            ${html.replace('<table', '<table class="xlsx-table"')}
          </div>
        `,
        title: file.name
      }
    } catch (error) {
      throw new Error(`Failed to preview XLSX: ${error.message}`)
    }
  },

  // Preview image files
  async previewImage(file) {
    try {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = (e) => {
          resolve({
            type: 'html',
            content: `<div class="image-preview"><h3>Image Preview</h3><img src="${e.target.result}" style="max-width: 100%; height: auto;" /></div>`,
            title: file.name
          })
        }
        reader.onerror = () => reject(new Error('Failed to read image file'))
        reader.readAsDataURL(file)
      })
    } catch (error) {
      throw new Error(`Failed to preview image: ${error.message}`)
    }
  },

  // Main preview function
  async previewFile(file) {
    const fileType = this.getFileType(file)

    switch (fileType) {
      case 'pdf':
        return await this.previewPDF(file)
      case 'docx':
        return await this.previewDOCX(file)
      case 'xlsx':
        return await this.previewXLSX(file)
      case 'jpg':
      case 'png':
        return await this.previewImage(file)
      default:
        throw new Error('Unsupported file type')
    }
  }
}