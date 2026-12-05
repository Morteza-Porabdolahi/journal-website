import styles from './QuizLink.module.css';
import Link from 'next/link';

export default function QuizLink() {
    return (
        <Link
            href="https://docs.google.com/forms/d/e/1FAIpQLSfVm-IIRFKXaVdg4gRKDR3urps02SjA9ntTeMo64ar0vNct1w/viewform?usp=dialog"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
            dir="rtl"
        >
            <span className={styles.dot} />
            <span>مسابقه شب علم</span>
            <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
        </Link>
    );
}
