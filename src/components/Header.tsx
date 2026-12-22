import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, User, Heart, ShoppingCart, Tag, Package, Gift, Clock, Shield, LogOut, LayoutDashboard, Repeat } from "lucide-react";
import MobileMenu from "@/components/MobileMenu";
import NotificationToggle from "@/components/NotificationToggle";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/lib/api/hooks";
import { ZelligeBand } from "@/components/brand/Zellige";

/** Most visited categories, shown in the header on wide screens. */
const HEADER_CATEGORIES: { label: string; to: string; wideOnly?: boolean }[] = [
  { label: "Bons plans", to: "/category/bons-plans" },
  { label: "K-Beauty", to: "/category/k-beauty" },
  { label: "Skincare", to: "/category/skincare" },
  { label: "Maquillage", to: "/category/maquillage" },
  { label: "Parfums", to: "/category/parfums" },
  { label: "Capillaire", to: "/category/capillaire" },
  // Hidden below 1440px, where the eight links do not fit.
  { label: "Corps & Bain", to: "/category/corps-bain", wideOnly: true },
  { label: "Marques", to: "/marques" },
];

const Header = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: cart } = useCart();
  const cartCount = (cart ?? []).reduce((sum, item) => sum + item.quantity, 0);
  const [profileOpen, setProfileOpen] = useState(false);
  // Kept in a ref so a pending close survives re-renders and can be cancelled
  // when the pointer moves from the icon into the menu.
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const handleMouseEnter = () => {
    cancelClose();
    setProfileOpen(true);
  };

  const handleMouseLeave = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setProfileOpen(false), 300);
  };

  useEffect(() => cancelClose, []);

  // With a mouse the menu already opened on hover, so the click that follows
  // must not toggle it shut again.
  const keepOpenOnMouseClick = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && profileOpen) event.preventDefault();
  };

  const handleSignOut = () => {
    logout();
    toast.success("Déconnexion réussie");
    navigate("/");
  };

  const handleSwitchAccount = () => {
    logout();
    toast.info("Connectez-vous avec un autre compte");
    navigate("/auth");
  };

  return (
    <header className="site-header bg-card shadow-sm">
      <div className="site-header__inner flex w-full flex-col gap-2 px-4 pb-4 pt-2 md:h-full md:flex-row md:items-center md:gap-0 md:pb-[14px] md:pt-0">
        <div className="flex w-full items-center gap-3 md:gap-6">
          <MobileMenu />

          {/* Logo */}
          <Link to="/" className="site-header__logo flex-shrink-0">
            <img
              src="/logo.webp"
              srcSet="/logo.webp 360w, /logo@2x.webp 720w"
              sizes="(min-width: 768px) 92px, 62px"
              width={360}
              height={290}
              alt="Paramazar by Hasna"
              className="h-[50px] w-auto object-contain md:h-[72px]"
            />
          </Link>

          {/* Main categories (the full list stays in "Catégories") */}
          <nav aria-label="Catégories principales" className="hidden min-w-0 flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1 xl:gap-2">
              {HEADER_CATEGORIES.map((category, index) => (
                // Laptops (1024–1279px) have room for the first four only.
                <li key={category.to} className={category.wideOnly ? "hidden min-[1440px]:block" : index >= 4 ? "hidden xl:block" : undefined}>
                  <NavLink
                    to={category.to}
                    className={({ isActive }) =>
                      `relative whitespace-nowrap rounded-full px-3 py-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground ${
                        isActive
                          ? "bg-accent font-semibold text-accent-foreground after:absolute after:inset-x-4 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-highlight"
                          : "font-medium text-foreground/80"
                      }`
                    }
                  >
                    {category.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Icons */}
          <div className="ml-auto flex shrink-0 items-center gap-1.5 md:gap-2">
            {/* Search now lives in the product filters; this opens it. */}
            <button
              aria-label="Rechercher un produit"
              onClick={() => navigate("/products", { state: { focusSearch: true } })}
              className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary hover:text-primary smooth-transition"
            >
              <Search className="h-5 w-5" />
            </button>
            <button 
              aria-label="Bons plans"
              onClick={() => navigate("/category/bons-plans")}
              className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary hover:text-primary smooth-transition"
            >
              <Tag className="h-5 w-5" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center border-0 p-0 text-[10px] bg-highlight text-highlight-foreground hover:bg-highlight">
                -25
              </Badge>
            </button>
            
            {isAuthenticated ? (
              <DropdownMenu open={profileOpen} onOpenChange={setProfileOpen} modal={false}>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Mon compte"
                    className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary hover:text-primary smooth-transition"
                    onPointerDown={keepOpenOnMouseClick}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <User className="h-5 w-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="w-64 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="px-3 py-2 border-b">
                    <p className="font-semibold text-foreground">Bonjour, {user?.name || user?.email?.split('@')[0] || 'vous'}</p>
                    <p className="text-xs text-muted-foreground">Commandes et Compte</p>
                  </div>
                  
                  <DropdownMenuItem onClick={() => navigate("/orders")} className="cursor-pointer py-2">
                    <Package className="mr-2 h-4 w-4" />
                    <span>Vos commandes</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => navigate("/profile")} className="cursor-pointer py-2">
                    <User className="mr-2 h-4 w-4" />
                    <span>Votre profil</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => navigate("/category/bons-plans")} className="cursor-pointer py-2">
                    <Gift className="mr-2 h-4 w-4" />
                    <span>Coupons et offres</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => navigate("/favorites")} className="cursor-pointer py-2">
                    <Heart className="mr-2 h-4 w-4" />
                    <span>Vos favoris</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate("/history")} className="cursor-pointer py-2">
                    <Clock className="mr-2 h-4 w-4" />
                    <span>Historique</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate("/profile#securite")} className="cursor-pointer py-2">
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Sécurité du compte</span>
                  </DropdownMenuItem>
                  
                  <NotificationToggle />
                  
                  <DropdownMenuSeparator />

                  {user?.role === "admin" && (
                    <DropdownMenuItem
                      onClick={() => navigate("/admin")}
                      className="cursor-pointer py-2"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span>Administration</span>
                    </DropdownMenuItem>
                  )}
                  
                  <DropdownMenuItem onClick={handleSwitchAccount} className="cursor-pointer py-2">
                    <Repeat className="mr-2 h-4 w-4" />
                    <span>Changer de compte</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer py-2 text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Se déconnecter</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <DropdownMenu open={profileOpen} onOpenChange={setProfileOpen} modal={false}>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Mon compte"
                    className="hover:text-primary smooth-transition p-2.5 md:p-2"
                    onPointerDown={keepOpenOnMouseClick}
                    onMouseEnter={handleMouseEnter}
                    onMouseLeave={handleMouseLeave}
                  >
                    <User className="h-5 w-5" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="end" 
                  className="w-64 max-h-[var(--radix-dropdown-menu-content-available-height)] overflow-y-auto"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                >
                  <div className="px-3 py-2 border-b">
                    <p className="font-semibold text-foreground">Bonjour, visiteur</p>
                    <p className="text-xs text-muted-foreground">Connectez-vous pour accéder à votre compte</p>
                  </div>
                  
                  <DropdownMenuItem onClick={() => navigate("/auth")} className="cursor-pointer py-2">
                    <User className="mr-2 h-4 w-4" />
                    <span>Se connecter / S'inscrire</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuSeparator />
                  
                  <DropdownMenuItem onClick={() => navigate("/category/bons-plans")} className="cursor-pointer py-2">
                    <Gift className="mr-2 h-4 w-4" />
                    <span>Coupons et offres</span>
                  </DropdownMenuItem>
                  
                  <DropdownMenuItem onClick={() => navigate("/history")} className="cursor-pointer py-2">
                    <Clock className="mr-2 h-4 w-4" />
                    <span>Historique</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            <button 
              onClick={() => navigate("/favorites")}
              aria-label="Mes favoris"
              className="hover:text-primary smooth-transition p-2.5 md:p-2 relative"
            >
              <Heart className="h-5 w-5" />
            </button>
            
            <button 
              onClick={() => navigate("/cart")}
              aria-label="Mon panier"
              className="hover:text-primary smooth-transition p-2.5 md:p-2 relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-primary text-primary-foreground">
                  {cartCount}
                </Badge>
              )}
            </button>
          </div>
        </div>
      </div>
      <ZelligeBand height={14} className="absolute inset-x-0 bottom-0" />
    </header>
  );
};

export default Header;
