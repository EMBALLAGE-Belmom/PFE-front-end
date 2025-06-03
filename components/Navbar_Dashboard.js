import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { 
  Menu, 
  X, 
  LayoutDashboard, 
  Package, 
  Archive, 
  ShoppingCart, 
  TrendingUp,
  LogOut,
  Circle,
  Package2,
  Factory
} from "lucide-react";

export default function Navbar_Dashboard(props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [activeLink, setActiveLink] = useState("");
  const navRef = useRef(null);
  const brandRef = useRef(null);
  const linksRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const indicatorRef = useRef(null);

  const navItems = [
    { href: "/Produits", label: "Produits", icon: Package2 },
    { href: "/fabrications", label: "Fabrications", icon: Factory },
    { href: "/stocks", label: "Stocks", icon: Archive },
    { href: "/AchatsCommandes", label: "Achats", icon: ShoppingCart },
    { href: "/CommandesVentes", label: "Ventes", icon: TrendingUp },
  ];

  useEffect(() => {
    // Set active link based on current route
    setActiveLink(router.pathname);
  }, [router.pathname]);

  useEffect(() => {
    // Initial animations
    const tl = gsap.timeline();
    
    tl.fromTo(navRef.current, 
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
    )
    .fromTo(brandRef.current,
      { x: -50, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
      "-=0.4"
    )
    .fromTo(linksRef.current?.children || [],
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: "power2.out" },
      "-=0.3"
    );

    // Floating animation for brand
    gsap.to(brandRef.current, {
      y: -2,
      duration: 2,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut"
    });

  }, []);

  useEffect(() => {
    // Mobile menu animation
    if (isOpen) {
      gsap.fromTo(mobileMenuRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
      );
      gsap.fromTo(mobileMenuRef.current?.children || [],
        { x: -30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: "power2.out", delay: 0.1 }
      );
    }
  }, [isOpen]);

  const handleLinkHover = (e, isEntering) => {
    const link = e.currentTarget;
    const icon = link.querySelector('.nav-icon');
    const text = link.querySelector('.nav-text');
    
    if (isEntering) {
      gsap.to(link, { scale: 1.05, duration: 0.2, ease: "power2.out" });
      gsap.to(icon, { rotate: 360, duration: 0.5, ease: "power2.out" });
      gsap.to(text, { x: 5, duration: 0.2, ease: "power2.out" });
    } else {
      gsap.to(link, { scale: 1, duration: 0.2, ease: "power2.out" });
      gsap.to(icon, { rotate: 0, duration: 0.3, ease: "power2.out" });
      gsap.to(text, { x: 0, duration: 0.2, ease: "power2.out" });
    }
  };

  const handleLogout = () => {
    // Logout animation
    gsap.to(navRef.current, {
      y: -100,
      opacity: 0,
      duration: 0.5,
      ease: "power2.in",
      onComplete: props.logout
    });
  };

  const toggleMobileMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Backdrop blur overlay */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-xl border-b dark:bg-gray-800  shadow-sm">
        <nav ref={navRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Brand */}
            <div ref={brandRef} className="flex items-center space-x-3">
              
              <Link 
                href={props.link || "/dashboard"}
                className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hover:from-purple-600 hover:to-blue-600 transition-all duration-300"
              >
                Atlantic Diffusion
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div ref={linksRef} className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeLink === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-300 group ${
                      isActive 
                        ? 'bg-blue-50 text-blue-600 shadow-sm' 
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                    onMouseEnter={(e) => handleLinkHover(e, true)}
                    onMouseLeave={(e) => handleLinkHover(e, false)}
                  >
                    <Icon className="w-4 h-4 nav-icon" />
                    <span className="nav-text font-medium text-sm">{item.label}</span>
                    
                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-600 rounded-full"></div>
                    )}
                  </Link>
                );
              })}
              
              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 ml-4 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 hover:scale-105 transition-all duration-300 group"
                onMouseEnter={(e) => handleLinkHover(e, true)}
                onMouseLeave={(e) => handleLinkHover(e, false)}
              >
                <LogOut className="w-4 h-4 nav-icon" />
                <span className="nav-text font-medium text-sm">Logout</span>
              </button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isOpen && (
            <div ref={mobileMenuRef} className="md:hidden py-4 border-t border-gray-100 mt-2">
              <div className="space-y-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeLink === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                        isActive 
                          ? 'bg-blue-50 text-blue-600' 
                          : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                      }`}
                      onClick={() => {
                        setActiveLink(item.href);
                        setIsOpen(false);
                      }}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
                
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-300"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          )}
        </nav>
      </div>
      
      {/* Spacer to prevent content overlap */}
      <div className="h-16"></div>
    </>
  );
}