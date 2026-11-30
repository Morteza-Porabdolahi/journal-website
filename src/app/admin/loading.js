import styles from './admin.module.css';

export default function AdminLoading() {
    return (
        <div
            className={styles.skeletonWrap}
            role="status"
            aria-busy="true"
            aria-label="در حال بارگذاری اطلاعات..."
        >
            <div className={styles.skeletonHeader}>
                <div className={`${styles.skeleton} ${styles.skeletonTitle}`} />
                <div
                    className={`${styles.skeleton} ${styles.skeletonSubtitle}`}
                />
            </div>

            <div className={styles.skeletonStatsGrid}>
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className={styles.skeletonStatCard}>
                        <div
                            className={`${styles.skeleton} ${styles.skeletonStatLabel}`}
                        />
                        <div
                            className={`${styles.skeleton} ${styles.skeletonStatValue}`}
                        />
                    </div>
                ))}
            </div>

            <div className={styles.skeletonPanel}>
                <div
                    className={`${styles.skeleton} ${styles.skeletonSectionTitle}`}
                />

                <div className={styles.skeletonList}>
                    {[0, 1, 2, 3].map((row) => (
                        <div key={row} className={styles.skeletonRow}>
                            <div
                                className={`${styles.skeleton} ${styles.skeletonThumb}`}
                            />
                            <div className={styles.skeletonRowBody}>
                                <div
                                    className={`${styles.skeleton} ${styles.skeletonLineLong}`}
                                />
                                <div
                                    className={`${styles.skeleton} ${styles.skeletonLineShort}`}
                                />
                            </div>
                            <div className={styles.skeletonRowActions}>
                                <div
                                    className={`${styles.skeleton} ${styles.skeletonBtn}`}
                                />
                                <div
                                    className={`${styles.skeleton} ${styles.skeletonBtn}`}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
