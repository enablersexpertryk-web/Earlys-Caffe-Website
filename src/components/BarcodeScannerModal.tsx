import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Camera } from 'lucide-react';

interface BarcodeScannerModalProps {
  open: boolean;
  onClose: () => void;
  onDetected: (code: string) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  open,
  onClose,
  onDetected,
}) => {
  const [error, setError] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const regionId = 'earles-barcode-reader';

  useEffect(() => {
    if (!open) return;
    let active = true;
    const scanner = new Html5Qrcode(regionId);
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 140 } },
        (decodedText) => {
          if (!active) return;
          onDetected(decodedText.trim());
          scanner.stop().catch(() => {});
          onClose();
        },
        () => {}
      )
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? `Camera unavailable: ${err.message}. You can still scan with a USB/Bluetooth barcode scanner directly in the search field.`
            : 'Unable to access camera.'
        );
      });

    return () => {
      active = false;
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [open, onClose, onDetected]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[#00291E]/60" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md bg-[#FFFDF7] border border-[#D4AF37] rounded-xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#003B2B] text-[#FFFDF7]">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="font-serif-display text-base font-semibold">Camera Barcode Scanner</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:text-[#D4AF37]" aria-label="Close scanner">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 space-y-3">
          {error ? (
            <p className="text-sm text-[#E85B16] bg-[#E85B16]/10 border border-[#E85B16]/30 rounded-lg p-3">
              {error}
            </p>
          ) : (
            <div id={regionId} className="w-full rounded-lg overflow-hidden bg-black min-h-[240px]" />
          )}
          <p className="text-xs text-[#555555] text-center">
            Point the camera at a product barcode or QR code.
          </p>
        </div>
      </div>
    </div>
  );
};
