import inventory from './inventory.json';

const images: Record<string, { src: string; alt: string; caption: string; width: number; height: number }> = {
  'twilight-crown': { src: '/media/twilight-crown-runtime.webp', alt: 'Titelmenü von Twilight Crown in der Defold-Linux-Fassung', caption: 'Defold 2.4.2 · Titelmenü, lokal gerendert', width: 1000, height: 660 },
  'gezeitenarchiv': { src: '/media/gezeitenarchiv-lotsenbucht.webp', alt: 'Laufzeitansicht der Lotsenbucht in Gezeitenarchiv', caption: 'Lotsenbucht · Defold 0.6.0, Runtime-Aufnahme aus dem Projekt', width: 960, height: 540 },
};
export const statusLabels = {
  aktiv: 'Aktiv', pausiert: 'Pausiert', eingestellt: 'Eingestellt',
  abgeschlossen: 'Abgeschlossen', archiviert: 'Archiviert', ungeklaert: 'Ungeklärt',
};
export type ProjectStatus = keyof typeof statusLabels;
export const projects = inventory.map(p => ({
  ...p,
  status: p.status as ProjectStatus,
  summary: p.description,
  image: images[p.slug],
}));
