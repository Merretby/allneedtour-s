import { useState } from "react";
import { Instagram, Phone, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { toast } from "sonner";
import { SITE } from "@/lib/site-info";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  // The site has no mail server: the message opens in WhatsApp, already
  // written and addressed to the shop; the visitor just presses send.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `Bonjour ${SITE.name},`,
      "",
      `Sujet : ${formData.subject.trim()}`,
      "",
      formData.message.trim(),
      "",
      `— ${formData.name.trim()} (${formData.email.trim()})`,
    ].join("\n");
    const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
    const opened = window.open(url, "_blank");
    if (opened) opened.opener = null; // WhatsApp's page gets no access back to the site
    else window.location.href = url; // pop-up blocked: open it here instead
    toast.success("WhatsApp s'ouvre avec votre message : appuyez sur Envoyer.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />

      <main className="container mx-auto min-w-0 px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-heading font-bold text-center mb-4">Nous Contacter</h1>
          <p className="text-center text-muted-foreground mb-12">
            Une question ? Besoin d'aide ? Notre équipe est là pour vous répondre.
          </p>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold mb-6">Informations de contact</h2>
              
              <div className="flex items-start gap-4 bg-card p-4 rounded-xl border border-border">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Instagram className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Instagram</h3>
                  <a
                    href={SITE.social.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {SITE.social.instagram.handle}
                  </a>
                  <p className="text-sm text-muted-foreground">Écrivez-nous en message privé</p>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-card p-4 rounded-xl border border-border">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Téléphone</h3>
                  <a
                    href={SITE.phone.href}
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {SITE.phone.display}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-card p-4 rounded-xl border border-border">
                <div className="bg-primary/10 p-3 rounded-full">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Adresse</h3>
                  <a
                    href={SITE.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {SITE.address.lines.map((line) => (
                      <span key={line} className="block">{line}</span>
                    ))}
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-2xl font-bold mb-6">Envoyer un message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Nom complet</label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Votre nom"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="votre@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Sujet</label>
                  <Input
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Objet de votre message"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <Textarea
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Votre message..."
                    rows={5}
                  />
                </div>

                <Button type="submit" className="w-full" size="lg">
                  <Send className="mr-2 h-5 w-5" />
                  Envoyer sur WhatsApp
                </Button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
