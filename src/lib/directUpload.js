import * as tus from 'tus-js-client';
import {
    cleanupUploadedFilesAction,
    createSignedUploadAction,
} from '@/src/app/admin/actions';

const BUCKET = 'journal-media';
const CHUNK_SIZE = 6 * 1024 * 1024;

const FILE_FIELD_MAP = {
    coverFile: { folder: 'issues', urlField: 'coverUrl', label: 'تصویر جلد' },
    pdfFile: { folder: 'issues', urlField: 'fileUrl', label: 'فایل PDF' },
    photoFile: {
        folder: 'members',
        urlField: 'photoUrl',
        removeField: 'removePhoto',
        label: 'تصویر پروفایل',
    },
    imgFile: {
        folder: 'news',
        urlField: 'imgUrl',
        removeField: 'removeImg',
        label: 'تصویر خبر',
    },
};

function getResumableSignEndpoint() {
    const parsed = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const host = parsed.hostname.endsWith('.supabase.co')
        ? parsed.hostname.replace(/\.supabase\.co$/, '.storage.supabase.co')
        : parsed.host;
    return `${parsed.protocol}//${host}/storage/v1/upload/resumable/sign`;
}

function uploadFileWithTus({ path, token, file, onLoadedBytes }) {
    return new Promise((resolve, reject) => {
        const upload = new tus.Upload(file, {
            endpoint: getResumableSignEndpoint(),
            retryDelays: [0, 3000, 5000, 10000, 20000],
            headers: {
                apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
                'x-signature': token,
            },
            uploadDataDuringCreation: true,
            removeFingerprintOnSuccess: true,
            chunkSize: CHUNK_SIZE,
            metadata: {
                bucketName: BUCKET,
                objectName: path,
                contentType: file.type || 'application/octet-stream',
                cacheControl: '3600',
            },
            onProgress: (bytesUploaded) => onLoadedBytes(bytesUploaded),
            onError: (err) => {
                const status = err?.originalResponse?.getStatus?.();
                reject(
                    new Error(
                        `خطا در آپلود ${file.name}: ${status ? `کد ${status}` : err?.message || 'خطای شبکه'}`
                    )
                );
            },
            onSuccess: () => {
                onLoadedBytes(file.size);
                resolve();
            },
        });

        upload.start();
    });
}

export async function uploadFormFilesDirectly(formData, onProgress) {
    const queue = Object.entries(FILE_FIELD_MAP)
        .map(([fileField, cfg]) => ({
            fileField,
            file: formData.get(fileField),
            ...cfg,
        }))
        .filter(({ file }) => file instanceof File && file.size > 0);

    if (queue.length === 0) return [];

    const totalBytes = queue.reduce((sum, item) => sum + item.file.size, 0);
    const uploadedUrls = [];
    let completedBytes = 0;

    try {
        for (const {
            fileField,
            folder,
            urlField,
            label,
            file,
            removeField,
        } of queue) {
            onProgress?.({
                phase: 'uploading',
                label: `در حال آماده‌سازی ${label}...`,
                percent: Math.min(
                    100,
                    Math.round((completedBytes / totalBytes) * 100)
                ),
            });

            const signed = await createSignedUploadAction({
                folder,
                fileName: file.name,
            });

            if (!signed.ok || !signed.token || !signed.path) {
                throw new Error(
                    signed.message || 'خطا در آماده‌سازی آپلود فایل!'
                );
            }

            await uploadFileWithTus({
                path: signed.path,
                token: signed.token,
                file,
                onLoadedBytes: (loaded) => {
                    const totalLoaded = Math.min(
                        completedBytes + loaded,
                        totalBytes
                    );
                    onProgress?.({
                        phase: 'uploading',
                        label: `در حال آپلود ${label}...`,
                        percent: Math.min(
                            100,
                            Math.round((totalLoaded / totalBytes) * 100)
                        ),
                    });
                },
            });

            completedBytes += file.size;
            formData.delete(fileField);
            formData.set(urlField, signed.publicUrl);
            if (removeField) formData.delete(removeField);
            uploadedUrls.push(signed.publicUrl);
        }

        return uploadedUrls;
    } catch (err) {
        if (uploadedUrls.length > 0)
            await cleanupUploadedFilesAction(uploadedUrls);
        throw err;
    }
}
