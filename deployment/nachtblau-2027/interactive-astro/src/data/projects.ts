export type Project = {
  slug: string;
  name: string;
  category: string;
  status: string;
  group: 'development' | 'available' | 'unverified';
  summary: string;
  detail: string;
  href?: string;
  hrefLabel?: string;
  version?: string;
  image?: { src: string; alt: string; caption: string; width: number; height: number };
};

export const projects: Project[] = [
  {
    slug: 'lumina', name: 'Lumina: Infinite Frontier', category: 'Spiel',
    status: 'Alpha · Browser', group: 'available',
    summary: 'Eine Sci-Fi-Voxel-Sandbox aus dem NachtBlau-Portfolio.',
    detail: 'Die Browserfassung ist über die bestehende Interactive-Seite erreichbar. Für Minecraft sind Java und Bedrock mit Geyser und Floodgate eingerichtet. Die öffentliche Bedrock-Erreichbarkeit ist derzeit unbestätigt.',
    version: 'Alpha v0.5', href: '/lumina/', hrefLabel: 'Browserfassung öffnen',
  },
  {
    slug: 'twilight-crown', name: 'Twilight Crown', category: 'Spiel',
    status: 'In Entwicklung', group: 'development', version: 'Defold 2.4.2 · Entwicklungsstand',
    summary: 'Ein Spielprojekt mit einer laufenden Defold-Entwicklung.',
    image: { src: '/media/twilight-crown-title.webp', alt: 'Titelgrafik mit einer Burg unter dem Mond', caption: 'Titelgrafik aus dem Projekt', width: 1024, height: 896 },
    detail: 'Der dokumentierte Defold-Stand befindet sich in der Entwicklung. Die ältere Godot-Fassung 2.0.0 im bisherigen Launcher ist davon getrennt. Für den neuen Stand liegt keine bestätigte öffentliche Veröffentlichung vor.',
  },
  {
    slug: 'gezeitenarchiv', name: 'Gezeitenarchiv', category: 'Spiel',
    status: 'In Entwicklung', group: 'development', version: '0.6.0 · technischer Zwischenstand',
    summary: 'Ein Spielprojekt auf Basis von Defold und Lua.',
    image: { src: '/media/gezeitenarchiv-runtime.webp', alt: 'Laufzeitansicht von Gezeitenarchiv in Windried bei Regen', caption: 'Laufzeitansicht · technischer Zwischenstand 0.6.0', width: 1440, height: 810 },
    detail: 'Der technische Gameplay-Zwischenstand enthält offene Aufgaben für die visuelle Gestaltung und die Laufzeitprüfung. Eine veröffentlichte Releasefassung ist nicht bestätigt.',
  },
  {
    slug: 'hybrixon-engine', name: 'Hybrixon', category: 'Technologie',
    status: 'Zuordnung offen', group: 'unverified',
    summary: 'Der eigenständige Engine-Stand ist derzeit nicht ausreichend belegt.',
    detail: 'Die Social-Plattform unter hybrixon.com ist ein eigenständiger Auftritt. Eine separate Engine-Architektur und ein öffentlicher Engine-Download sind noch nicht bestätigt.',
  },
  {
    slug: 'bluepole-grand-prix', name: 'Bluepole Grand Prix', category: 'Spiel',
    status: 'Status ungeklärt', group: 'unverified',
    summary: 'Ein Rennspiel, das im bisherigen Launcher aufgeführt wird.',
    detail: 'Der Launcher nennt Version 0.1.0. Ein aktueller Entwicklungsstand oder ein freigegebenes Release ist nicht bestätigt.',
  },
  {
    slug: 'iron-front', name: 'Iron Front', category: 'Spiel',
    status: 'Status ungeklärt', group: 'unverified',
    summary: 'Ein eigenständiger Webauftritt aus dem NachtBlau-Portfolio.',
    detail: 'Die Spielseite ist erreichbar. Der aktuelle Entwicklungsstatus ist noch offen.',
    href: 'https://iron-front.nachtblau-interactive.com/', hrefLabel: 'Bestehende Spielseite öffnen',
  },
  {
    slug: 'polaris-os', name: 'Polaris OS', category: 'Systemprojekt',
    status: 'Technischer Vorabstand', group: 'unverified',
    summary: 'Ein früher Entwicklungsstand eines Betriebssystemprojekts.',
    detail: 'Die bestehende Projektseite weist auf offene Boot- und Recovery-Prüfungen hin. Ein getestetes Release ist nicht bestätigt.',
    href: '/polaris-os/', hrefLabel: 'Projektseite öffnen',
  },
  {
    slug: 'screen-and-play', name: 'NachtBlau Screen & Play', category: 'Projekt',
    status: 'Status ungeklärt', group: 'unverified',
    summary: 'Die Projektzuordnung ist noch offen.',
    detail: 'Für eine Beschreibung, Versionsangabe oder Verlinkung liegt derzeit keine bestätigte Quelle vor.',
  },
  {
    slug: 'nightscope', name: 'NightScope', category: 'Spiel',
    status: 'Aktivität ungeklärt', group: 'unverified',
    summary: 'Die bestehende Seite führt NightScope als Alpha.',
    detail: 'Die bisherige Präsentation nennt Alpha v1.0. Die laufende Entwicklung ist nicht bestätigt.',
    href: '/nightscope/', hrefLabel: 'Bestehende Projektseite öffnen',
  },
  {
    slug: 'symbiose', name: 'Symbiose', category: 'Buch & Galerie',
    status: 'Präsentation verfügbar', group: 'available',
    summary: 'Buch und Illustrationen aus dem NachtBlau-Portfolio.',
    detail: 'Die bestehende Präsentation umfasst die Buchseite und die Illustrationsgalerie.',
    href: '/symbiose.html', hrefLabel: 'Buchseite öffnen',
  },
];
