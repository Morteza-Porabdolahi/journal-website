import styles from '../admin.module.css';

export default function UploadProgressBar({ status }) {
    if (!status) return null;
    const isSaving = status.phase === 'saving';
    const percent = isSaving ? 100 : (status.percent ?? 0);

    return (
        <div
            className={styles.uploadStatusBox}
            role="status"
            aria-live="polite"
        >
            <div className={styles.uploadStatusTop}>
                <span>{status.label}</span>
                <span className={styles.uploadPercent}>
                    {`${percent.toLocaleString('fa-IR')}٪`}
                </span>
            </div>
            <div className={styles.progressTrack}>
                <div
                    className={`${styles.progressFill} ${isSaving ? styles.progressFillSaving : ''}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}
