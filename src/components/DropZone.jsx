'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Loader2 } from 'lucide-react'

/**
 * Avoid the File System Access API path used by react-dropzone/file-selector
 * which throws NotAllowedError in some secure contexts/headless browsers.
 * We read files directly from dataTransfer.files or the input element.
 */
async function getFilesFromEvent(evt) {
  if (evt.dataTransfer?.files) {
    return Array.from(evt.dataTransfer.files)
  }
  if (evt.target?.files) {
    return Array.from(evt.target.files)
  }
  return []
}

export default function DropZone({ onParsed, onError }) {
  const [loading, setLoading] = useState(false)

  const onDrop = useCallback(
    async (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (!file) return

      setLoading(true)
      onError(null)

      const formData = new FormData()
      formData.append('file', file)

      try {
        const res = await fetch('/api/parse-pdf', {
          method: 'POST',
          body: formData,
        })

        const data = await res.json()

        if (!res.ok) {
          onError(data.error || 'Failed to parse PDF.')
          return
        }

        onParsed(data)
      } catch {
        onError(
          'Failed to read PDF. Please ensure it is a valid text-based invoice.',
        )
      } finally {
        setLoading(false)
      }
    },
    [onParsed, onError],
  )

  const onDropRejected = useCallback(
    (fileRejections) => {
      const firstError = fileRejections[0]?.errors[0]?.message
      onError(firstError || 'Only PDF files are accepted.')
    },
    [onError],
  )

  const { getRootProps, getInputProps, isDragActive, isDragReject } =
    useDropzone({
      onDrop,
      onDropRejected,
      getFilesFromEvent,
      accept: { 'application/pdf': ['.pdf'] },
      maxFiles: 1,
      disabled: loading,
      multiple: false,
    })

  return (
    <section aria-label="PDF file upload area">
      <div
        {...getRootProps()}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all duration-200 ${
          loading
            ? 'border-gray-200 bg-gray-100/50'
            : isDragReject
              ? 'border-red-300 bg-red-50'
              : isDragActive
                ? 'border-indigo-400 bg-indigo-50 shadow-lg shadow-indigo-100'
                : 'border-gray-300 bg-white hover:border-indigo-300 hover:bg-gray-50/80 hover:shadow-md'
        }`}
        role="button"
        tabIndex={0}
        aria-label="Upload a PDF invoice file"
      >
        <input {...getInputProps()} disabled={loading} aria-hidden="true" />

        {loading ? (
          <>
            <Loader2
              className="mb-4 h-12 w-12 animate-spin text-indigo-500"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-gray-600">
              Parsing your invoice…
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Extracting data from PDF
            </p>
          </>
        ) : isDragReject ? (
          <>
            <FileText
              className="mb-4 h-12 w-12 text-red-400"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-red-600">
              PDF files only
            </p>
          </>
        ) : isDragActive ? (
          <>
            <Upload
              className="mb-4 h-12 w-12 text-indigo-500"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-indigo-600">
              Drop your invoice here
            </p>
          </>
        ) : (
          <>
            <Upload
              className="mb-4 h-12 w-12 text-gray-400"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-gray-600">
              Drag &amp; drop your invoice PDF
            </p>
            <p className="mt-1 text-xs text-gray-400">
              or click to browse files
            </p>
          </>
        )}
      </div>
    </section>
  )
}
