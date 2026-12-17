import inventory from './inventory.json';

const images: Record<string, { src: string; alt: string; caption: string; width: number; height: number }> = {
  'twilight-crown': { src: '/media/twilight-crown-runtime.webp', alt: 'Titelmenü von Twilight Crown in der Defold-Linux-Fassung', caption: 'Defold 2.4.2 · Titelmenü, lokal gerendert', width: 1000, height: 660 },
  'gezeitenarchiv': { src: '/media/gezeitenarchiv-lotsenbucht.webp', alt: 'Laufzeitansicht der Lotsenbucht in Gezeitenarchiv', caption: 'Lotsenbucht · Defold 0.6.0, Runtime-Aufnahme aus dem Projekt', width: 960, height: 540 },
};
const summaries: Record<string, string> = {
  'twilight-crown': 'Ein Spielprojekt mit laufender Defold-Entwicklung.',
  'gezeitenarchiv': 'Ein Pixelspiel in Entwicklung mit Defold und Lua.',
  'bluepole-grand-prix': 'Historische Webpräsentation eines Rennspiels.',
  'iron-front': 'Historische Spielpräsentation mit ungeklärter weiterer Entwicklung.',
  'polaris-os': 'Ein Betriebssystemprojekt mit offenen technischen Prüfungen.',
  'hybrixon': 'Eine eigenständige Social-Plattform mit PHP und SQLite.',
  'lumina': 'Minecraft-Projekt mit Java- und Bedrock-Betrieb sowie einer Browserpräsentation.',
  'screen-and-play': 'Redaktionelle Themen zu Spielen, Hardware und Medien.',
  'space-striker-3d': 'Ein auf itch.io veröffentlichtes Windows-Spiel mit Godot.',
  'nightscope': 'Eine historische browserbasierte Spielpräsentation.',
  'symbiose': 'Buch und Illustrationsgalerie aus dem NachtBlau-Portfolio.',
  'auralis-os': 'Eine technische ReactOS-basierte x86-Vorschau.',
  'nachtblau-crew': 'Community mit Forum, Nachrichten und Benutzerkonten.',
  'nachtblau-interactive': 'Studio-Webseite für Spiele, Systeme und Geschichten.',
  'nachtblau-hub': 'Launcher und Präsentationsoberfläche für NachtBlau-Projekte.',
  'lumina-launcher': 'Historischer Desktop-Launcher für Lumina.',
};
export const statusLabels = {
  aktiv: 'Aktiv', pausiert: 'Pausiert', eingestellt: 'Eingestellt',
  abgeschlossen: 'Abgeschlossen', archiviert: 'Archiviert', ungeklaert: 'Ungeklärt',
};
export type ProjectStatus = keyof typeof statusLabels;
export const projects = inventory.map(p => ({
  ...p,
  status: p.status as ProjectStatus,
  summary: summaries[p.slug] ?? p.name,
  image: images[p.slug],
}));
