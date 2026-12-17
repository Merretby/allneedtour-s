import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopBar from "@/components/TopBar";
import Header from "@/components/Header";
import Navigation from "@/components/Navigation";
import HeroCarousel from "@/components/HeroCarousel";
import ProductGridSkeleton from "@/components/ProductGridSkeleton";
import ProductCarousel from "@/components/ProductCarousel";
import SeasonalBanner from "@/components/SeasonalBanner";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Globe } from "lucide-react";
import { Star } from "lucide-react";
import { Tag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBlackFriday, useProducts, useRecommendations, useSeedProduct } from "@/lib/api/hooks";
import { formatPrice, productPath, resolveImageUrl, toNumber } from "@/lib/format";

const Index = () => {
  const navigate = useNavigate();
  const seedProduct = useSeedProduct();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("bestsellers");
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const { data, isLoading } = useProducts({ limit: 12 });
  const { data: picks, isLoading: picksLoading } = useRecommendations();
  const { data: blackFriday } = useBlackFriday();
  const recommendedProducts = data?.data ?? [];
  // The admin's picks, or the latest products until the admin chooses some.
  const featuredProducts = picks && picks.length > 0 ? picks : recommendedProducts;
  const featuredLoading = picksLoading || (!picks?.length && isLoading);
  const deals = recommendedProducts.filter(
    (product) => toNumber(product.compare_at_price) > toNumber(product.price)
  );
  const activeProducts =
    activeTab === "bestsellers"
      ? recommendedProducts.slice(0, 4)
      : (deals.length > 0 ? deals : recommendedProducts).slice(0, 4);
  const seeMorePath =
    activeTab === "bestsellers" ? "/category/nouveautes" : "/category/bons-plans";

  const brands = [
    { name: "MAKEUP BY MARIO", category: "Maquillage" },
    { name: "MAKE UP FOR EVER", category: "Maquillage" },
    { name: "Huda Beauty", category: "Maquillage" },
    { name: "BYS Cosmetics", category: "Maquillage" },
    { name: "Charlotte Tilbury", category: "Maquillage" },
    { name: "Fenty Beauty", category: "Maquillage" },
    { name: "e.l.f. Cosmetics", category: "Maquillage" },
    { name: "Too Faced", category: "Maquillage" },
    { name: "tarte", category: "Maquillage" },
    { name: "Benefit Cosmetics", category: "Maquillage" },
    { name: "Rare Beauty", category: "Maquillage" },
    { name: "PASTEL", category: "Maquillage" },
    { name: "NARS", category: "Maquillage" },
    { name: "NYX Professional Makeup", category: "Maquillage" },
    { name: "The Ordinary", category: "Soins" },
  ];

  const testimonials = [
    {
      id: 1,
      name: "Sarah M.",
      rating: 5,
      comment:
        "Livraison rapide et produits de qualité ! Je recommande vivement.",
      photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face&fm=webp&q=75",
    },
    {
      id: 2,
      name: "Amina K.",
      rating: 5,
      comment: "Le meilleur site pour les produits K-Beauty au Maroc !",
      photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face&fm=webp&q=75",
    },
    {
      id: 3,
      name: "Leila B.",
      rating: 5,
      comment: "Service client au top, emballage soigné. Parfait !",
      photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face&fm=webp&q=75",
    },
  ];

  // Auto-scroll testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000); // Change every 5 seconds

    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <Header />
      <Navigation />
      <div className="min-w-0">
        <HeroCarousel />

      {/* Black Friday Section */}
      {blackFriday?.active && (blackFriday.products?.length ?? 0) > 0 && (
        <section className="border-y border-destructive/20 bg-destructive/5 py-12">
          <div className="container mx-auto px-4">
            <div className="mb-8 text-center">
              <div className="inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-1 text-sm font-semibold text-destructive-foreground">
                <Tag className="h-4 w-4" />
                Black Friday
              </div>
              <h2 className="mt-4 text-3xl md:text-4xl font-heading font-bold text-foreground">
                Offres Black Friday
              </h2>
              <p className="text-muted-foreground">
                Une sélection à prix réduit, pendant la campagne uniquement
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {blackFriday.products.slice(0, 4).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  promoLabel="Black Friday"
                />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Button
                onClick={() => navigate("/black-friday")}
                className="rounded-full"
              >
                Voir toutes les offres →
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Recommendations Section */}
      <section className="container mx-auto px-4 py-10 md:py-16">
        <div className="mb-8 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">
            Nos recommandations beauté
          </h2>
          <p className="text-muted-foreground">
            Une sélection personnalisée pour vous
          </p>
        </div>
        {featuredLoading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <ProductCarousel products={featuredProducts} />
        )}
      </section>

      {/* Best-sellers & Deals Section */}
      <section className="bg-secondary">
        <div className="container mx-auto px-4 py-10 md:py-16">
          <div className="mb-8 flex flex-col items-center gap-6">
            <div
              role="tablist"
              aria-label="Sélection"
              className="inline-flex rounded-full border border-border bg-card p-1 shadow-sm"
            >
              {[
                { value: "bestsellers", label: "Best-sellers" },
                { value: "deals", label: "Bonnes affaires" },
              ].map((option) => (
                <button
                  key={option.value}
                  role="tab"
                  aria-selected={activeTab === option.value}
                  onClick={() => setActiveTab(option.value)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors md:px-8 md:py-2.5 md:text-base ${
                    activeTab === option.value
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">
            {activeProducts.slice(0, 3).map((product) => (
              <Link
                key={product.id}
                to={productPath(product)}
                onClick={() => seedProduct(product)}
                className="group hover-lift"
              >
                <div className="mb-3 aspect-square overflow-hidden rounded-xl bg-card">
                  <img
                    src={resolveImageUrl(product.image_url, 400)}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover smooth-transition group-hover:scale-105"
                  />
                </div>
                <h3 className="mb-1 line-clamp-2 font-sans text-sm font-medium text-foreground">
                  {product.name}
                </h3>
                <div className="flex items-baseline gap-2">
                  <p className="font-semibold text-foreground">{formatPrice(product.price)}</p>
                  {toNumber(product.compare_at_price) > toNumber(product.price) && (
                    <p className="text-sm text-muted-foreground line-through">
                      {formatPrice(product.compare_at_price)}
                    </p>
                  )}
                </div>
              </Link>
            ))}

            <button
              type="button"
              onClick={() => navigate(seeMorePath)}
              className="group relative aspect-square overflow-hidden rounded-xl hover-lift"
            >
              <img
                src={resolveImageUrl(activeProducts[3]?.image_url ?? activeProducts[0]?.image_url, 400)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="absolute inset-0 bg-black/55 transition-colors group-hover:bg-black/65" />
              <span className="relative flex h-full flex-col items-center justify-center gap-3 p-3 text-white md:gap-4 md:p-6">
                <span className="text-center font-heading text-base font-bold md:text-2xl">
                  {activeTab === "bestsellers"
                    ? "Découvrir tous nos Best-sellers"
                    : "Voir toutes nos Bonnes affaires"}
                </span>
                <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-foreground">
                  Voir tout →
                </span>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Seasonal Essentials */}
      <section className="container mx-auto px-4 py-10 md:py-16">
        <div className="mb-8 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">
            Indispensables de la saison
          </h2>
          <p className="text-muted-foreground">
            Les must-have pour votre routine beauté
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
          <SeasonalBanner title="Collection Été" bgColor="bg-wellness" />
          <SeasonalBanner title="Hydratation Intense" bgColor="bg-primary" />
          <SeasonalBanner title="Hiver Cocooning" bgColor="bg-accent" />
          <SeasonalBanner title="Protection Solaire" bgColor="bg-[hsl(40_60%_88%)]" />
        </div>
      </section>

      {/* Brands Section */}
      <section className="bg-secondary py-10 md:py-16 overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center mb-8">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground text-center">
              Nos marques
            </h2>
          </div>
          
          {/* Scrolling Marquee */}
          <div className="relative">
            <style>{`
              @keyframes scroll {
                0% {
                  transform: translateX(0);
                }
                100% {
                  transform: translateX(-50%);
                }
              }
              .animate-scroll {
                animation: scroll 40s linear infinite;
              }
              .animate-scroll:hover {
                animation-play-state: paused;
              }
            `}</style>
            
            <div className="flex gap-6 animate-scroll">
              {/* First set of brands */}
              {brands.map((brand, index) => (
                <div
                  key={`brand-1-${index}`}
                  className="flex-shrink-0 hover:scale-110 transition-transform duration-300 min-w-[200px]"
                >
                  <span className="font-bold text-foreground text-lg">
                    {brand.name}
                  </span>
                </div>
              ))}
              {/* Duplicate set for seamless loop */}
              {brands.map((brand, index) => (
                <div
                  key={`brand-2-${index}`}
                  className="flex-shrink-0 hover:scale-110 transition-transform duration-300 min-w-[200px]"
                >
                  <span className="font-bold text-foreground text-lg">
                    {brand.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Loyalty Program */}
      <section className="container mx-auto px-4 py-10 md:py-16">
        <div className="relative bg-primary rounded-3xl overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 to-accent/90"></div>
          <div className="grid md:grid-cols-2 gap-8 items-center relative z-10">
            <div className="h-full flex items-center justify-center p-6 pb-0 md:min-h-[400px] md:p-12">
              <div className="relative">
                <div className="absolute inset-0 bg-primary-foreground/10 rounded-full blur-3xl"></div>
                <img 
                  src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&auto=format&fit=crop&q=80" 
                  alt="Loyalty Program" 
                  className="relative w-full h-full object-cover max-w-sm rounded-3xl drop-shadow-2xl"
                />
              </div>
            </div>
            <div className="p-6 pt-0 md:p-12">
              <div className="inline-block bg-primary-foreground/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                <span className="text-primary-foreground text-sm font-semibold">✨ Exclusif</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-heading font-bold text-primary-foreground mb-6 leading-tight">
                Programme de fidélité Para La Grand
              </h2>
              <p className="text-primary-foreground/90 text-lg mb-8 leading-relaxed">
                Profitez d'avantages exclusifs, de réductions personnalisées et
                de cadeaux surprise à chaque commande.
              </p>
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="bg-card text-foreground hover:bg-card/90 hover:scale-105 transition-all duration-300 rounded-full px-8 py-6 text-lg font-semibold shadow-xl"
              >
                Savoir plus →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-secondary py-10 md:py-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center mb-8">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground text-center">
              Avis clients
            </h2>
          </div>
          
          {/* Single testimonial card with auto-scroll */}
          <div className="relative max-w-4xl mx-auto">
            <div className="overflow-hidden">
              <div 
                className="flex transition-transform duration-700 ease-in-out"
                style={{
                  transform: `translateX(-${currentTestimonial * 100}%)`
                }}
              >
                {testimonials.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="w-full flex-shrink-0"
                  >
                    <div className="bg-gradient-to-br from-card to-card/50 rounded-3xl p-6 md:p-12 md:mx-4 max-md:shadow-none md:shadow-2xl backdrop-blur-sm border border-border/50">
                      <div className="flex flex-col items-center">
                        {/* Photo */}
                        <div className="relative mb-6">
                          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl"></div>
                          <img 
                            src={testimonial.photo}
                            alt={testimonial.name}
                            className="relative w-24 h-24 rounded-full object-cover border-4 border-primary/20 shadow-xl"
                          />
                        </div>
                        
                        {/* Stars */}
                        <div className="flex gap-1 mb-6">
                          {[...Array(testimonial.rating)].map((_, i) => (
                            <Star
                              key={i}
                              className="h-5 w-5 fill-primary text-primary"
                            />
                          ))}
                        </div>
                        
                        {/* Comment */}
                        <p className="text-foreground text-base md:text-xl mb-6 text-center leading-relaxed md:leading-relaxed max-w-2xl">
                          "{testimonial.comment}"
                        </p>
                        
                        {/* Name */}
                        <p className="text-lg font-bold text-foreground">
                          {testimonial.name}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Dots indicator */}
            <div className="flex justify-center gap-2 mt-6">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    currentTestimonial === index 
                      ? 'bg-primary w-8' 
                      : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
            
            {/* Add Comment Button */}
            <div className="flex justify-center mt-8">
              <Button 
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-full px-8 py-6 text-lg font-semibold shadow-xl hover:scale-105 transition-all duration-300"
                onClick={() => {
                  toast({
                    title: "Connexion requise",
                    description: "Veuillez vous inscrire ou vous connecter pour laisser un avis.",
                    duration: 5000,
                  });
                }}
              >
                Ajouter un avis
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* See Also */}
      <section className="container mx-auto px-4 py-10 md:py-16">
        <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-6 md:mb-12 text-center">
          Voir aussi
        </h2>
        
        <div className="bg-card rounded-3xl p-5 md:p-12 shadow-lg">
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-8 lg:grid-cols-5">
            {/* K-beauty Column */}
            <div>
              <h3 className="font-bold text-foreground text-lg mb-4">K-beauty</h3>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes solaires coréennes</button></li>
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Sérum coréen à la vitamine C</button></li>
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Sérums pour les cils</button></li>
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes solaires naturelles</button></li>
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes hydratantes pour peaux sèches</button></li>
                <li><button onClick={() => navigate("/category/k-beauty")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Maquillage Igari</button></li>
              </ul>
            </div>

            {/* J-beauty Column */}
            <div>
              <h3 className="font-bold text-foreground text-lg mb-4">J-beauty</h3>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Masques coréens</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Sérum Niacinamide</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Acide hyaluronique</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Meilleures crèmes solaires pour le visage</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Sérums pour peaux sèches</button></li>
              </ul>
            </div>

            {/* Maquillage chinois Column */}
            <div>
              <h3 className="font-bold text-foreground text-lg mb-4">Maquillage chinois</h3>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("/category/maquillage")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes hydratantes visage</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Sérum à la vitamine C</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes solaires minérales</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Lotions toniques pour peaux grasses</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Nettoyants visage pour peaux sèches</button></li>
              </ul>
            </div>

            {/* Soin du visage Column */}
            <div>
              <h3 className="font-bold text-foreground text-lg mb-4">Soin du visage</h3>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">BB crèmes</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Acide bêta-hydroxylé</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes hydratantes avec SPF</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes hydratantes pour peaux grasses</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes hydratantes pour peaux sensibles</button></li>
              </ul>
            </div>

            {/* Maquillage coréen Column */}
            <div>
              <h3 className="font-bold text-foreground text-lg mb-4">Maquillage coréen</h3>
              <ul className="space-y-2">
                <li><button onClick={() => navigate("/category/maquillage")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Rouges à lèvres</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Soins aux probiotiques</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Crèmes solaires teintées</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Nettoyants visage pour peaux grasses</button></li>
                <li><button onClick={() => navigate("/category/skincare")} className="text-muted-foreground hover:text-primary transition-colors text-sm text-left">Nettoyants visage pour peaux sensibles</button></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      </div>
      <Footer />
    </div>
  );
};

export default Index;
