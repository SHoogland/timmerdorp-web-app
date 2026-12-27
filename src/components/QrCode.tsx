import { Html5Qrcode, Html5QrcodeScannerState } from 'html5-qrcode';
import { useEffect, useState } from 'react';

interface QrCodeProps {
    fps: number;
    qrbox: { width: number, height: number };
    qrCodeSuccessCallback: (decodedText: string) => void;
    qrCodeErrorCallback?: (error: any) => void;
}

const QrCode = (props: QrCodeProps) => {
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const scanner = new Html5Qrcode('qrscanner', false);
        let started: Promise<unknown> | null = null;
        let unmounted = false;

        // Deferred, so a mount that is undone at once (React's strict mode)
        // never touches the camera.
        const timer = setTimeout(() => {
            started = scanner
                .start(
                    { facingMode: 'environment' },
                    { fps: props.fps, qrbox: props.qrbox },
                    props.qrCodeSuccessCallback,
                    props.qrCodeErrorCallback,
                )
                .catch((error) => {
                    console.error('Camera could not start', error);
                    if (!unmounted) setFailed(true);
                })
                .finally(() => {
                    if (!unmounted) setLoading(false);
                });
        });

        return () => {
            unmounted = true;
            clearTimeout(timer);
            // Wait for a start that is still under way, or the camera stays on.
            started?.then(() => {
                if (scanner.getState() === Html5QrcodeScannerState.SCANNING) return scanner.stop();
            });
        };
    }, []);

    return (
        <>
        {loading && <p>Camera starten…</p>}
        {!loading && !failed && <p>Richt de camera op de QR-code van het ticket.</p>}
        {failed && <p role="alert">De camera kan niet starten. Geef deze site toegang tot je camera in de instellingen van je browser en probeer het opnieuw.</p>}
        <div id="qrscanner" />
        </>
    );
};

export default QrCode;