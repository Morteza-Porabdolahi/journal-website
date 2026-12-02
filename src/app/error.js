'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import styles from './error.module.css';

export default function RootError({ error, reset }) {
    const router = useRouter();
    const [isRetrying, startTransition] = useTransition();

    const handleRetry = () => {
        startTransition(() => {
            router.refresh();
            reset();
        });
    };

    return (
        <main className={styles.wrapper} dir="rtl">
            <section className={styles.card} role="alert">
                <div className={styles.badge} aria-hidden="true">
                    !
                </div>
                <h1 className={styles.title}>خطایی در بارگذاری صفحه رخ داد</h1>
                <p className={styles.text}>
                    ممکن است اتصال اینترنت یا ارتباط با سرور موقتاً دچار اختلال
                    شده باشد. لطفاً لحظه‌ای دیگر دوباره تلاش کنید.
                </p>

                <div className={styles.actions}>
                    <button
                        type="button"
                        onClick={handleRetry}
                        disabled={isRetrying}
                        className={styles.primaryBtn}
                    >
                        {isRetrying ? 'در حال تلاش مجدد...' : 'تلاش مجدد'}
                    </button>

                    <a href="/" className={styles.secondaryBtn}>
                        صفحه اصلی
                    </a>
                </div>
            </section>
        </main>
    );
}
