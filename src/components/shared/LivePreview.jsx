import { QRCodeSVG } from "qrcode.react";
import { memo } from "react";

const LivePreview = function ({
  encoded,
  transparent,
  size,
  margin,
  level,
  logoSrc,
}) {
  if (!encoded) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
        <p className="text-sm text-gray-400">QR preview appears here</p>
      </div>
    );
  }

  return (
    <div className="qr-preview flex items-center justify-center h-64 bg-gray-50 rounded-lg overflow-hidden">
      <QRCodeSVG
        value={encoded}
        size={200}
        fgColor="#000000"
        bgColor="#ffffff"
        level={level || "M"}
        marginSize={margin || 2}
        imageSettings={
          logoSrc
            ? {
                src: logoSrc,
                width: 40,
                height: 40,
                excavate: true,
                opacity: 1,
              }
            : undefined
        }
      />
    </div>
  );
};

export default LivePreview;
