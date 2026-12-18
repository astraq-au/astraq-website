import { control, divIcon, DomEvent, map, marker, tileLayer, type LatLngLiteral } from "leaflet";
import "leaflet/dist/leaflet.css";

export function mountOpenOfficeMap(
  container: HTMLDivElement,
  position: LatLngLiteral,
  zh: boolean,
  onMarker: (element: HTMLElement, recenter: () => void) => void,
  onError: () => void,
) {
  const zoom = 16;
  const view = map(container, {
    center: position, zoom, minZoom: 3, maxZoom: 19,
    scrollWheelZoom: false, zoomControl: false,
  });
  control.zoom({
    zoomInTitle: zh ? "放大" : "Zoom in",
    zoomOutTitle: zh ? "缩小" : "Zoom out",
  }).addTo(view);
  const layer = tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    referrerPolicy: "strict-origin-when-cross-origin",
  });
  let loaded = false;
  layer.once("tileload", () => { loaded = true; });
  layer.once("load", () => { if (!loaded) onError(); });
  layer.addTo(view);

  // Leaflet moves the anchor with the coordinates. React owns the accessible button inside it.
  const node = document.createElement("div");
  DomEvent.disableClickPropagation(node);
  marker(position, {
    icon: divIcon({ html: node, className: "office-anchor", iconSize: [0, 0] }),
    keyboard: false,
  }).addTo(view);
  onMarker(node, () => view.setView(position, zoom));

  const resize = new ResizeObserver(() => view.invalidateSize({ animate: false }));
  resize.observe(container);
  return () => {
    resize.disconnect();
    layer.off("load tileload");
    view.remove();
  };
}
