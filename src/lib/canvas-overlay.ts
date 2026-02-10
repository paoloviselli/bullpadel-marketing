import type { LogoPosition } from "@/components/shared/brand-overlay";

export async function compositeLogoOverlay(params: {
  imageUrl: string;
  logoBase64: string;
  position: LogoPosition;
  opacity: number; // 0.5 to 1.0
  imageWidth: number;
  imageHeight: number;
}): Promise<Blob> {
  const { imageUrl, logoBase64, position, opacity, imageWidth, imageHeight } =
    params;

  // Load the generated image
  const generatedImg = await loadImage(imageUrl);
  // Load the logo
  const logoImg = await loadImage(logoBase64);

  // Create canvas at the target dimensions
  const canvas = document.createElement("canvas");
  canvas.width = imageWidth;
  canvas.height = imageHeight;
  const ctx = canvas.getContext("2d")!;

  // Draw generated image scaled to fill canvas
  ctx.drawImage(generatedImg, 0, 0, imageWidth, imageHeight);

  // Calculate logo size (~12% of image width)
  const logoScale = 0.12;
  const logoW = imageWidth * logoScale;
  const logoH = (logoImg.height / logoImg.width) * logoW;

  // Calculate position with 3% padding
  const padding = imageWidth * 0.03;
  const { x, y } = getLogoPosition(
    position,
    imageWidth,
    imageHeight,
    logoW,
    logoH,
    padding
  );

  // Draw logo with opacity
  ctx.globalAlpha = opacity;
  ctx.drawImage(logoImg, x, y, logoW, logoH);
  ctx.globalAlpha = 1.0;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Failed to export canvas"));
      },
      "image/png",
      1.0
    );
  });
}

function getLogoPosition(
  position: LogoPosition,
  imgW: number,
  imgH: number,
  logoW: number,
  logoH: number,
  padding: number
): { x: number; y: number } {
  switch (position) {
    case "tl":
      return { x: padding, y: padding };
    case "tr":
      return { x: imgW - logoW - padding, y: padding };
    case "bl":
      return { x: padding, y: imgH - logoH - padding };
    case "br":
      return { x: imgW - logoW - padding, y: imgH - logoH - padding };
    case "cb":
      return { x: (imgW - logoW) / 2, y: imgH - logoH - padding };
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image"));
    img.src = src;
  });
}
