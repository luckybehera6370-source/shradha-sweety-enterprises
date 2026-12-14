import { Droplets } from "lucide-react";

function isHttpsUrl(value) {
  try { return new URL(value).protocol === "https:"; }
  catch { return false; }
}

export default function ProductVisual({ product, detail = false }) {
  if (product.imageUrl && isHttpsUrl(product.imageUrl)) {
    return <div className={`product-image product-photo${detail ? " detail-image" : ""}`}>
      <img src={product.imageUrl} alt={`${product.name} product`} loading="lazy" />
    </div>;
  }
  return <div className={`product-image product-placeholder${detail ? " detail-image" : ""}`} aria-label={`${product.name} image not provided`}>
    <Droplets size={detail ? 70 : 44} /><span>Product photograph not provided</span>
  </div>;
}

