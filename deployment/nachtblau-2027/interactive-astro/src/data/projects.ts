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
    slug: 'nachtblau-lumina-minecraft', name: 'NachtBlau Lumina · Minecraft', category: 'Minecraft-Server',
    status: 'Serverportal verfügbar · Spielstatus separat prüfen', group: 'available',
    version: 'Android 2.0.0',
    summary: 'Minecraft-Crossplay für Java und Bedrock über Geyser und Playit.',
    detail: 'Das Spielerportal bietet getrennte Statusabfragen und Verbindungsdaten für Java und Bedrock. Die zuletzt dokumentierten Tunnel müssen im Playit-Dashboard bestätigt werden. Ein erfolgreicher Statusabruf ersetzt keinen Beitritt im Spiel.',
    href: 'https://nachtblau-minecraft.bloodyangel0295.chatgpt.site/launcher', hrefLabel: 'Minecraft-Launcher öffnen',
  },
  {
    slug: 'lumina', name: 'Lumina: Infinite Frontier', category: 'Spiel',
    status: 'Alpha · Browser', group: 'available',
    summary: 'Eine Sci-Fi-Voxel-Sandbox aus dem NachtBlau-Portfolio.',
    detail: 'Die Browserfassung dieses Spielprojekts ist über die bestehende Interactive-Seite erreichbar. Das Minecraft-Serverportal NachtBlau Lumina wird separat geführt.',
    version: 'Alpha v0.5', href: '/lumina/', hrefLabel: 'Browserfassung öffnen',
  },
  {
    slug: 'twilight-crown', name: 'Twilight Crown', category: 'Spiel',
    status: 'In Entwicklung', group: 'development', version: 'Defold 2.4.2 · Entwicklungsstand',
    summary: 'Ein Spielprojekt mit einer laufenden Defold-Entwicklung.',
    image: { src: '/media/twilight-crown-runtime.webp', alt: 'Titelmenü von Twilight Crown in der Defold-Linux-Fassung', caption: 'Defold 2.4.2 · Titelmenü, lokal gerendert', width: 1000, height: 660 },
    detail: 'Der Defold-Stand 2.4.2 enthält 181 Räume. Die Quellprüfung dokumentiert Kampagnen- und Spielstandtests. Die ältere Godot-Fassung im bisherigen Launcher ist davon getrennt. Ein öffentlicher Defold-Release ist nicht freigegeben.',
  },
  {
    slug: 'gezeitenarchiv', name: 'Gezeitenarchiv', category: 'Spiel',
    status: 'In Entwicklung', group: 'development', version: '0.6.0 · technischer Zwischenstand',
    summary: 'Ein Spielprojekt auf Basis von Defold und Lua.',
    image: { src: '/media/gezeitenarchiv-lotsenbucht.webp', alt: 'Laufzeitansicht der Lotsenbucht in Gezeitenarchiv', caption: 'Lotsenbucht · Defold 0.6.0, Runtime-Aufnahme aus dem Projekt', width: 960, height: 540 },
    detail: 'Der Defold/Lua-Zwischenstand enthält GBA-inspirierte Pixelgrafik. Laufzeitaufnahmen zeigen die Lotsenbucht. Die Release-Checkliste führt weitere Plattform- und Spieltests als offen.',
  },
  {
    slug: 'hybrixon', name: 'Hybrixon', category: 'Social-Plattform',
    status: 'Portal verfügbar', group: 'available',
    summary: 'Eigenständiges Social-Portal mit PHP und SQLite.',
    detail: 'Der dokumentierte Portal-Quellstand verwendet PHP und SQLite. Ein isolierter Symfony-7.4-Pilot prüft eine einzelne Health-Route. Eine separate Data-Oriented- oder Multithreading-Engine ist nicht belegt.',
    href: 'https://hybrixon.com/', hrefLabel: 'Social-Portal öffnen',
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
    status: 'Redaktion', group: 'available',
    summary: 'Redaktionelle Themen und Nachrichten rund um Spiele, Hardware und Medien.',
    detail: 'Vorgesehener Rhythmus ist Mittwoch, Freitag und Sonntag. Externe Meldungen sind im Nachrichtenbereich als automatischer Feed gekennzeichnet.',
    href: '/screen-play.html', hrefLabel: 'Redaktion öffnen',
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
