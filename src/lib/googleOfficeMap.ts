let loading: Promise<typeof google.maps> | undefined;

declare global {
  interface Window {
    astraqMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

function loadMaps(key: string) {
  if (window.google?.maps?.OverlayView) return Promise.resolve(window.google.maps);
  if (loading) return loading;
  loading = new Promise<typeof google.maps>((resolve, reject) => {
    const script = document.createElement("script");
    const query = new URLSearchParams({ key, loading: "async", callback: "astraqMapsReady" });
    window.astraqMapsReady = () => {
      delete window.astraqMapsReady;
      if (window.google?.maps?.OverlayView) resolve(window.google.maps);
      else reject(new Error("Google Maps did not initialise"));
    };
    script.onerror = () => {
      delete window.astraqMapsReady;
      loading = undefined;
      script.remove();
      reject(new Error("Google Maps did not load"));
    };
    script.async = true;
    script.src = `https://maps.googleapis.com/maps/api/js?${query}`;
    document.head.append(script);
  });
  return loading;
}

export function mountOfficeMap(
  container: HTMLDivElement,
  key: string,
  position: google.maps.LatLngLiteral,
  onMarker: (element: HTMLElement, recenter: () => void) => void,
  onError: () => void
) {
  let disposed = false;
  let overlay: google.maps.OverlayView | undefined;
  const previousFailure = window.gm_authFailure;
  window.gm_authFailure = onError;

  loadMaps(key).then(maps => {
    if (disposed) return;
    const map = new maps.Map(container, {
      center: position,
      zoom: 16,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });
    const node = document.createElement("div");
    node.style.position = "absolute";
    maps.OverlayView.preventMapHitsAndGesturesFrom(node);

    // Google moves the pane during panning and recalculates the projection on zoom.
    overlay = new maps.OverlayView();
    overlay.onAdd = function () {
      this.getPanes()?.overlayMouseTarget.append(node);
      onMarker(node, () => {
        map.setZoom(16);
        map.panTo(position);
      });
    };
    overlay.draw = function () {
      const pixel = this.getProjection().fromLatLngToDivPixel(position);
      if (!pixel) return;
      node.style.left = `${pixel.x}px`;
      node.style.top = `${pixel.y}px`;
    };
    overlay.onRemove = () => node.remove();
    overlay.setMap(map);
  }).catch(() => {
    if (!disposed) onError();
  });

  return () => {
    disposed = true;
    overlay?.setMap(null);
    window.gm_authFailure = previousFailure;
  };
}
