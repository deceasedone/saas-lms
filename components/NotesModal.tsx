"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Download, Copy, Check, FileText } from "lucide-react"
import { jsPDF } from "jspdf"
import html2canvas from "html2canvas-pro"
import NotesContent from "@/components/NotesContent"

interface NotesModalProps {
  notes: string
  subject: string
  topic: string
  onClose: () => void
}

const NotesModal = ({ notes, subject, topic, onClose }: NotesModalProps) => {
  const [copied, setCopied] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const notesRef = useRef<HTMLDivElement>(null)

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(notes)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadPDF = async () => {
    setIsDownloading(true)
    // Lay the notes out at page width, off screen
    const tempContainer = document.createElement("div")
    try {
      tempContainer.style.cssText =
        "position: absolute; left: -9999px; top: 0; width: 800px; padding: 40px; background: #ffffff; box-sizing: border-box;"

      const title = document.createElement("h1")
      title.className = "text-3xl font-bold text-ink"
      title.textContent = "Session Notes"

      const details = document.createElement("p")
      details.className = "mt-2 mb-6 border-b border-blush pb-5 text-ink/75"
      details.textContent = `${topic} (${subject})`

      tempContainer.append(title, details, notesRef.current!.cloneNode(true))
      document.body.appendChild(tempContainer)

      // Use html2canvas with specific options to avoid color parsing issues
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        width: 800,
        height: tempContainer.scrollHeight,
      })

      const imgData = canvas.toDataURL("image/jpeg", 0.92)
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const imgWidth = pdfWidth
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      // Handle multiple pages if content is too long
      let heightLeft = imgHeight
      let position = 0

      pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight)
      heightLeft -= pdfHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight)
        heightLeft -= pdfHeight
      }

      pdf.save(`${subject.replace(/[^a-z0-9]/gi, '_')}-${topic.replace(/[^a-z0-9]/gi, '_')}-notes.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      // Enhanced fallback with better user guidance
      const fallbackMessage = `PDF generation failed due to a technical issue. 

Alternative options:
1. Click "Copy to Clipboard" below, then paste into Google Docs or Word and save as PDF
2. Use your browser's Print function (Ctrl+P) and select "Save as PDF"
3. Take a screenshot of the notes for quick reference

The notes content is still available to copy!`
      
      alert(fallbackMessage)
    } finally {
      tempContainer.remove()
      setIsDownloading(false)
    }
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col bg-white p-0 border-0 shadow-2xl">
        <DialogHeader className="p-6 border-b border-blush/30 sticky top-0 bg-white z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 shrink-0 bg-ocean rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <DialogTitle className="text-2xl font-bold text-ink">Session Notes</DialogTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-sun text-ink border-0">{subject}</Badge>
              <Badge className="bg-ocean text-white border-0">AI-Generated</Badge>
            </div>
          </div>
          <div className="text-ink/75 mt-1">{topic}</div>
        </DialogHeader>

        {/* Notes Content */}
        <div className="overflow-y-auto p-6 flex-grow">
          <div ref={notesRef} className="bg-white p-4 rounded-lg">
            <NotesContent notes={notes} />
          </div>
        </div>

        {/* Actions Footer */}
        <div className="p-4 sm:p-6 border-t border-blush/30 sticky bottom-0 bg-white z-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={handleCopyToClipboard}
              className="border-ocean text-ocean hover:bg-ocean hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy to Clipboard
                </>
              )}
            </Button>

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="bg-ocean hover:bg-ocean-dark text-white font-semibold"
              >
                {isDownloading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default NotesModal