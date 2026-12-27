import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, Gamepad2 } from "lucide-react";
import { SITE } from "@shared/site";

const projects = [
  { name: "NachtBlau Lumina", kind: "Minecraft-Server", status: "Serverprojekt",
    href: "https://nacht-blau.de", action: "NachtBlau Website",
    description: "Minecraft mit Java, Bedrock und Geyser. Öffentliche Serveradresse noch nicht bestätigt." },
  { name: "Twilight Crown", kind: "Action-Adventure", status: "In Entwicklung",
    href: "https://github.com/Wuza0295/Twilight-Crown", action: "Projekt auf GitHub",
    description: "Erkunde Kronenhof und Dungeons im eigenständigen Action-Adventure." },
  { name: "Kart-Rennspiel", kind: "Kart-Racing", status: "In Entwicklung",
    href: "", action: "", description: "Das NachtBlau-Kartprojekt befindet sich in Entwicklung. Ein öffentlicher Projektlink steht noch aus." },
  { name: "Gezeitenarchiv", kind: "Pixel-RPG", status: "In Entwicklung",
    href: "https://github.com/Wuza0295/Gezeitenarchiv", action: "Projekt auf GitHub",
    description: "Ein tropisches Pixel-RPG mit Kreaturen, Erkundung und Fangsystem." },
];

const network = [
  { name: "NachtBlau Interactive", href: SITE.interactiveUrl },
  { name: "NachtBlau Website", href: SITE.webspaceUrl },
  { name: "NachtBlau Crew auf GitHub", href: SITE.githubUrl },
  { name: "NachtBlau GitHub-Profil", href: SITE.githubOrgUrl },
  { name: "Hybrixon – GitHub-Suche", href: "https://github.com/search?q=Hybrixon&type=repositories" },
];

export default function Launcher() {
  return (
    <div className="container py-12 space-y-10">
      <header className="space-y-3">
        <Gamepad2 className="h-9 w-9 text-primary" />
        <h1 className="text-4xl font-black gradient-text">NachtBlau Launcher</h1>
        <p className="text-muted-foreground">Spiele, Projekte und Netzwerkseiten an einem Ort.</p>
      </header>
      <section aria-labelledby="games-heading" className="space-y-4">
        <h2 id="games-heading" className="text-2xl font-bold">Spiele & Server</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map(project => (
            <Card key={project.name} className="bg-card border-border">
              <CardContent className="p-6 space-y-3">
                <Badge variant="outline">{project.status}</Badge>
                <h3 className="text-xl font-bold">{project.name}</h3>
                <p className="text-sm text-primary">{project.kind}</p>
                <p className="text-muted-foreground">{project.description}</p>
                {project.href && <a className="inline-flex items-center gap-2 text-primary underline"
                  href={project.href} target="_blank" rel="noopener noreferrer">
                  {project.action} <ExternalLink size={16} />
                </a>}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="network-heading" className="space-y-4">
        <h2 id="network-heading" className="text-2xl font-bold">NachtBlau Netzwerk</h2>
        <div className="flex flex-wrap gap-4">
          {network.map(link => <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary underline">{link.name} <ExternalLink size={14} /></a>)}
          <Link href="/forum" className="text-primary underline">Crew Forum</Link>
          <Link href="/portal" className="text-primary underline">Social Portal</Link>
        </div>
      </section>
    </div>
  );
}
