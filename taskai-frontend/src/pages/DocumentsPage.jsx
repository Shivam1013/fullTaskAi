// ============================================================
// src/pages/DocumentsPage.jsx
// Document management with AI analysis.
// Features:
//   - Drag-and-drop file upload (react-dropzone)
//   - AI document analysis (summary, key points, suggested tasks)
//   - Document library with type icons
// ============================================================

import React, { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useAppContext } from '../context/AppContext'
import { analyseDocument } from '../utils/aiService'
import toast from 'react-hot-toast'
import styles from './DocumentsPage.module.css'

// File type icons (emoji — replace with SVG icons in production)
const TYPE_ICONS = {
  pdf:   '📄',
  docx:  '📝',
  image: '🖼',
  figma: '🎨',
  xlsx:  '📊',
  other: '📎',
}

// Human-readable file sizes
function formatSize(bytes) {
  if (typeof bytes === 'string') return bytes // already formatted
  if (bytes < 1024)        return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

export default function DocumentsPage() {
  const { state, actions } = useAppContext()
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [analysing, setAnalysing] = useState(null)   // doc id being analysed

  // ---- File drop handler ----
  const onDrop = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      // Determine type from extension
      const ext = file.name.split('.').pop().toLowerCase()
      const type = ['pdf'].includes(ext) ? 'pdf'
                 : ['doc','docx'].includes(ext) ? 'docx'
                 : ['png','jpg','jpeg','gif','webp'].includes(ext) ? 'image'
                 : ['fig'].includes(ext) ? 'figma'
                 : ['xlsx','xls'].includes(ext) ? 'xlsx'
                 : 'other'

      // Add document to state
      const newDoc = {
        name:        file.name,
        size:        formatSize(file.size),
        type,
        uploadedBy:  state.currentUser.id,
        uploadedAt:  new Date().toISOString(),
        analysed:    false,
        summary:     null,
      }
      actions.addDocument(newDoc)
      toast.success(`Uploaded: ${file.name}`)
    }
  }, [state.currentUser.id, actions])

  // react-dropzone setup
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // Accept common document types
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
    },
    maxSize: 50 * 1024 * 1024, // 50MB max
  })

  // ---- AI Analysis ----
  async function analyseDoc(doc) {
    setAnalysing(doc.id)
    try {
      // In a real app, read file contents. For demo, use filename as context.
      const mockText = `Document: ${doc.name}. This is a project document related to the final year project on AI-powered task management.`
      const result = await analyseDocument(mockText, doc.name)

      // Update document with AI analysis results
      actions.updateDocument(doc.id, {
        analysed: true,
        summary:  result.summary,
        keyPoints: result.keyPoints,
        suggestedTasks: result.suggestedTasks,
        documentType: result.documentType,
      })

      // Auto-create suggested tasks
      if (result.suggestedTasks?.length > 0) {
        result.suggestedTasks.forEach(t => {
          actions.addTask({
            title:      t.title,
            desc:       `Suggested from document: ${doc.name}`,
            priority:   t.priority,
            status:     'backlog',
            tags:       ['from-doc'],
            assignees:  [],
            subtasks:   [],
            comments:   [],
            progress:   0,
            aiGenerated: true,
          })
        })
        toast.success(`✦ AI created ${result.suggestedTasks.length} tasks from document`)
      }

      // Update selected doc if it's the one being analysed
      if (selectedDoc?.id === doc.id) {
        setSelectedDoc(prev => ({ ...prev, analysed: true, summary: result.summary, keyPoints: result.keyPoints }))
      }

    } catch {
      toast.error('Analysis failed')
    } finally {
      setAnalysing(null)
    }
  }

  // Format upload date
  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className={styles.page}>

      {/* ---- Header ---- */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Documents</h1>
          <p className={styles.subtitle}>{state.documents.length} files · AI-powered analysis</p>
        </div>
      </div>

      {/* ---- Upload zone ---- */}
      <div
        {...getRootProps()}
        className={`${styles.dropzone} ${isDragActive ? styles.dropzoneActive : ''}`}
      >
        <input {...getInputProps()} />
        <div className={styles.dropzoneInner}>
          <div className={styles.dropzoneIcon}>{isDragActive ? '⬇' : '☁'}</div>
          <div className={styles.dropzoneText}>
            {isDragActive
              ? 'Drop files here...'
              : 'Drag & drop files, or click to browse'
            }
          </div>
          <div className={styles.dropzoneHint}>PDF, DOCX, PNG, JPG up to 50MB</div>
        </div>
      </div>

      {/* ---- Document list + detail panel ---- */}
      <div className={styles.content}>

        {/* Document grid */}
        <div className={styles.docGrid}>
          {state.documents.map(doc => {
            const uploader = state.team.find(m => m.id === doc.uploadedBy)
            return (
              <div
                key={doc.id}
                className={`${styles.docCard} ${selectedDoc?.id === doc.id ? styles.docSelected : ''}`}
                onClick={() => setSelectedDoc(doc)}
              >
                {/* File icon */}
                <div className={styles.docIcon}>{TYPE_ICONS[doc.type] || TYPE_ICONS.other}</div>

                {/* File info */}
                <div className={styles.docInfo}>
                  <div className={styles.docName}>{doc.name}</div>
                  <div className={styles.docMeta}>
                    <span>{doc.size}</span>
                    <span>·</span>
                    <span>{formatDate(doc.uploadedAt)}</span>
                  </div>
                  <div className={styles.docUploader}>
                    {uploader && (
                      <>
                        <span
                          className={styles.uploaderAvatar}
                          style={{ background: `color-mix(in srgb, ${uploader.color}, transparent 85%)`, color: uploader.color }}
                        >
                          {uploader.avatar}
                        </span>
                        <span>{uploader.name.split(' ')[0]}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Analysed badge */}
                <div className={styles.docStatus}>
                  {doc.analysed
                    ? <span className={styles.badgeAnalysed}>✓ Analysed</span>
                    : <button
                        className={styles.analyseBtn}
                        onClick={e => { e.stopPropagation(); analyseDoc(doc) }}
                        disabled={analysing === doc.id}
                      >
                        {analysing === doc.id ? '...' : '✦ Analyse'}
                      </button>
                  }
                </div>
              </div>
            )
          })}
        </div>

        {/* ---- Detail panel (right side) ---- */}
        {selectedDoc && (
          <div className={styles.detailPanel}>
            <div className={styles.detailHeader}>
              <span className={styles.detailIcon}>{TYPE_ICONS[selectedDoc.type] || TYPE_ICONS.other}</span>
              <div className={styles.detailTitle}>{selectedDoc.name}</div>
              <button className={styles.closeDetailBtn} onClick={() => setSelectedDoc(null)}>✕</button>
            </div>

            <div className={styles.detailBody}>
              <div className={styles.detailMeta}>
                <div className={styles.detailMetaItem}>
                  <span className={styles.detailMetaLabel}>Size</span>
                  <span>{selectedDoc.size}</span>
                </div>
                <div className={styles.detailMetaItem}>
                  <span className={styles.detailMetaLabel}>Uploaded</span>
                  <span>{formatDate(selectedDoc.uploadedAt)}</span>
                </div>
                <div className={styles.detailMetaItem}>
                  <span className={styles.detailMetaLabel}>Type</span>
                  <span>{selectedDoc.type.toUpperCase()}</span>
                </div>
              </div>

              {selectedDoc.analysed && selectedDoc.summary && (
                <>
                  <div className={styles.detailSection}>
                    <div className={styles.detailSectionTitle}>✦ AI Summary</div>
                    <div className={styles.detailSummary}>{selectedDoc.summary}</div>
                  </div>

                  {selectedDoc.keyPoints && (
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>Key Points</div>
                      <ul className={styles.keyPoints}>
                        {selectedDoc.keyPoints.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedDoc.suggestedTasks && selectedDoc.suggestedTasks.length > 0 && (
                    <div className={styles.detailSection}>
                      <div className={styles.detailSectionTitle}>Suggested Tasks</div>
                      {selectedDoc.suggestedTasks.map((t, i) => (
                        <div key={i} className={styles.suggestedTask}>
                          <span className={`${styles.taskPrio} ${styles['prio_' + t.priority]}`}>{t.priority}</span>
                          <span>{t.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {!selectedDoc.analysed && (
                <button
                  className={styles.analyseFullBtn}
                  onClick={() => analyseDoc(selectedDoc)}
                  disabled={analysing === selectedDoc.id}
                >
                  {analysing === selectedDoc.id ? '✦ Analysing...' : '✦ Analyse with AI'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
