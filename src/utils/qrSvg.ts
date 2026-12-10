import qrcode from 'qrcode-generator';

export interface QrSvgData {
  size: number;
  pathD: string;
}

export function buildQrSvgData(url: string): QrSvgData {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 2;
  const size = count + quiet * 2;
  const parts: string[] = [];

  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) {
        parts.push(`M${col + quiet},${row + quiet}h1v1h-1z`);
      }
    }
  }

  return { size, pathD: parts.join('') };
}
