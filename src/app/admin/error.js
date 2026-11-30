'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './admin.module.css';

export default function AdminError({ error, reset }) {
    const router = useRouter();
    const [isRetrying, startTransition] = useTransition();

    const handleRetry = () => {
        startTransition(() => {
            router.refresh();
            reset();
        });
    };

    return (
        <section className={styles.errorCard} role="alert" dir="rtl">
            <div className={styles.errorIcon} aria-hidden="true">
                !
            </div>
            <h2 className={styles.errorTitle}>
                مشکلی در بارگذاری این بخش پیش آمد
            </h2>
            <p className={styles.errorText}>
                ممکن است اتصال اینترنت یا ارتباط با پایگاه داده موقتاً قطع شده
                باشد. لطفاً دوباره تلاش کنید.
            </p>

            <div className={styles.errorActions}>
                <button
                    type="button"
                    onClick={handleRetry}
                    disabled={isRetrying}
                    className={styles.submitBtn}
                    style={{ marginTop: 0 }}
                >
                    {isRetrying ? 'در حال تلاش مجدد...' : 'تلاش مجدد'}
                </button>

                <Link href="/admin" className={styles.cancelBtn}>
                    بازگشت به نمای کلی
                </Link>
            </div>
        </section>
    );
}
