'use client';

import { useEffect, useRef, useState } from 'react';
import styles from '../admin.module.css';

function formatFileSize(bytes) {
    if (!bytes) return '۰ بایت';
    if (bytes < 1024) return `${bytes.toLocaleString('fa-IR')} بایت`;
    if (bytes < 1024 * 1024) {
        return `${Number((bytes / 1024).toFixed(1)).toLocaleString('fa-IR')} کیلوبایت`;
    }
    return `${Number((bytes / (1024 * 1024)).toFixed(2)).toLocaleString('fa-IR')} مگابایت`;
}

function matchesAccept(file, accept) {
    if (!accept) return true;
    const rules = accept
        .split(',')
        .map((r) => r.trim().toLowerCase())
        .filter(Boolean);

    const fileType = (file.type || '').toLowerCase();
    const fileName = file.name.toLowerCase();

    return rules.some((rule) => {
        if (rule.startsWith('.')) return fileName.endsWith(rule);
        if (rule.endsWith('/*')) return fileType.startsWith(rule.slice(0, -1));
        return fileType === rule;
    });
}

export function FileInput({
    name,
    accept,
    required = false,
    title = 'فایل را اینجا بکشید یا انتخاب کنید',
    hint,
}) {
    const inputRef = useRef(null);
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dropError, setDropError] = useState('');

    const isPdfMode = accept?.toLowerCase().includes('pdf');

    // Generate and clean up live image thumbnails
    useEffect(() => {
        if (!file || !file.type.startsWith('image/')) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    // Clear preview automatically when parent ActionForm calls form.reset()
    useEffect(() => {
        const form = inputRef.current?.form;
        if (!form) return;

        const handleReset = () => {
            setFile(null);
            setDropError('');
            setIsDragging(false);
        };

        form.addEventListener('reset', handleReset);
        return () => form.removeEventListener('reset', handleReset);
    }, []);

    const openPicker = () => inputRef.current?.click();

    const handleChange = (e) => {
        const selected = e.target.files?.[0] || null;
        setDropError('');
        setFile(selected);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        const dropped = e.dataTransfer?.files?.[0];
        if (!dropped) return;

        if (!matchesAccept(dropped, accept)) {
            setDropError('فرمت این فایل مجاز نیست.');
            return;
        }

        const dt = new DataTransfer();
        dt.items.add(dropped);
        if (inputRef.current) {
            inputRef.current.files = dt.files;
        }
        setDropError('');
        setFile(dropped);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        if (inputRef.current) inputRef.current.value = '';
        setFile(null);
        setDropError('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openPicker();
        }
    };

    return (
        <div
            className={[
                styles.dropzone,
                isDragging ? styles.dropzoneDragging : '',
                file ? styles.dropzoneFilled : '',
            ].join(' ')}
            onClick={!file ? openPicker : undefined}
            onKeyDown={!file ? handleKeyDown : undefined}
            onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            role={!file ? 'button' : undefined}
            tabIndex={!file ? 0 : undefined}
            aria-label={title}
        >
            <input
                ref={inputRef}
                type="file"
                name={name}
                accept={accept}
                required={required}
                onChange={handleChange}
                tabIndex={-1}
                className={styles.dropzoneInput}
            />

            {!file ? (
                <div className={styles.dropzoneEmpty}>
                    <div className={styles.dropzoneIcon} aria-hidden="true">
                        {isPdfMode ? (
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="9" y1="15" x2="15" y2="15" />
                                <line x1="12" y1="12" x2="12" y2="18" />
                            </svg>
                        ) : (
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                            >
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                        )}
                    </div>

                    <div className={styles.dropzoneCopy}>
                        <span className={styles.dropzoneTitle}>{title}</span>
                        {hint && (
                            <span className={styles.dropzoneHint}>{hint}</span>
                        )}
                    </div>

                    <span className={styles.dropzoneActionPill}>
                        انتخاب فایل
                    </span>
                </div>
            ) : (
                <div className={styles.dropzoneSelected}>
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={file.name}
                            className={styles.dropzoneThumb}
                        />
                    ) : (
                        <div
                            className={styles.dropzoneFileBadge}
                            aria-hidden="true"
                        >
                            {file.name
                                .split('.')
                                .pop()
                                ?.slice(0, 4)
                                .toUpperCase() || 'FILE'}
                        </div>
                    )}

                    <div className={styles.dropzoneFileInfo}>
                        <span className={styles.dropzoneFileName} dir="ltr">
                            {file.name}
                        </span>
                        <span className={styles.dropzoneFileSize}>
                            {formatFileSize(file.size)}
                        </span>
                    </div>

                    <div className={styles.dropzoneFileActions}>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                openPicker();
                            }}
                            className={styles.dropzoneChangeBtn}
                        >
                            تغییر
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className={styles.dropzoneClearBtn}
                            aria-label="حذف فایل انتخاب‌شده"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {dropError && <p className={styles.dropzoneError}>{dropError}</p>}
        </div>
    );
}
