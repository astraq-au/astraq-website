import "./DieselTruckMedia.css";

type PhotoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export function DieselHeroMedia({ src, alt, width, height }: PhotoProps) {
  return (
    <>
      <div className="diesel-hero-media">
        <img src={src} alt={alt} width={width} height={height} fetchPriority="high" />
        <div className="diesel-hero-wash" />
        <div className="diesel-hero-fade" />
      </div>
      <div className="diesel-hero-top-shade" aria-hidden="true" />
    </>
  );
}

export function DieselProductPhoto({ src, alt, width, height }: PhotoProps) {
  return (
    <figure className="diesel-product-photo">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
    </figure>
  );
}
