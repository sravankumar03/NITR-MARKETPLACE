import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Send, MessageSquare, Shield, Zap, Users, ArrowRight, GraduationCap, ShoppingBag } from 'lucide-react';
import ProductCarousel from '@/components/ProductCarousel';

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      icon: Shield,
      title: "Safe & Secure",
      description: "Trade with verified NITR students only. Your safety is our priority.",
      color: "text-green-600"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "Find what you need instantly with our smart search and filters.",
      color: "text-yellow-600"
    },
    {
      icon: MessageSquare,
      title: "Direct Chat",
      description: "Connect directly with sellers through our built-in messaging system.",
      color: "text-blue-600"
    },
    {
      icon: Users,
      title: "Community Driven",
      description: "Built by students, for students. Join our growing community.",
      color: "text-purple-600"
    }
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section - Reduced padding */}
      <section className="py-12 md:py-16 lg:py-20 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-slate-100 opacity-50"></div>
        <div className="absolute top-20 left-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl animate-float" style={{
          animationDelay: '1s'
        }}></div>
        
        <div className="max-w-7xl mx-auto container-padding relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-6 px-4 py-2 text-sm font-medium animate-pulse-glow">
              🎓 Built for NITR Students
            </Badge>
            
            <h1 className="heading-primary mb-6 animate-slide-up text-balance">
              Your Campus Marketplace
              <span className="text-gradient block mt-2">Made Simple</span>
            </h1>
            
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{
              animationDelay: '0.2s'
            }}>
              Buy, sell, and trade with fellow NIT Rourkela students. From textbooks to laptops, 
              find everything you need in one trusted platform.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{
              animationDelay: '0.4s'
            }}>
              {user ? (
                <>
                  <Button asChild size="lg" className="btn-primary group">
                    <Link to="/explore">
                      <Search className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                      Explore Items
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="btn-secondary group">
                    <Link to="/sell">
                      <Send className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                      Sell Something
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild size="lg" className="btn-primary group">
                    <Link to="/register">
                      Get Started Free
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="btn-secondary">
                    <Link to="/about">Learn More</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Carousel - Reduced padding */}
      <section className="py-8 md:py-12 bg-gradient-to-b from-white to-slate-50/30">
        <ProductCarousel />
      </section>

      {/* New 3-Field Stats Section */}
      <section className="py-8 md:py-10 bg-white/50 backdrop-blur-sm border-y border-slate-200/50">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">7,000+</h3>
              <p className="text-slate-600 font-medium">NITR Students</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <GraduationCap className="h-8 w-8" />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">One Campus</h3>
              <p className="text-slate-600 font-medium">Connected Marketplace</p>
            </div>
            
            <div className="flex flex-col items-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 mb-4">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">One Platform</h3>
              <p className="text-slate-600 font-medium">For All Your Needs</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Reduced padding */}
      <section className="py-8 md:py-12 bg-gradient-to-br from-slate-50 to-white">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="text-center mb-12">
            <h2 className="heading-secondary mb-4">Why Choose NITR Market?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              We've built the perfect platform for student-to-student trading
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={feature.title} className="feature-card group animate-slide-up" style={{
                animationDelay: `${index * 0.1}s`
              }}>
                <CardHeader className="text-center pb-4">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-soft mb-4 group-hover:shadow-soft-lg transition-all group-hover:scale-110 ${feature.color}`}>
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-slate-600 leading-relaxed">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer - Reduced padding */}
      <footer className="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-8 md:py-10">
        <div className="max-w-7xl mx-auto container-padding">
          {/* Desktop View */}
          <div className="hidden md:block">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-4">NITR Market — Built for Students, by Students</h3>
            </div>
            
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">NM</span>
                </div>
                <span className="font-semibold">NITR Market</span>
              </div>
              
              <div className="flex items-center gap-8">
                <Link to="/about" className="hover:text-primary transition-colors">About</Link>
                <span className="text-slate-400">·</span>
                <span className="hover:text-primary transition-colors cursor-pointer">Terms</span>
                <span className="text-slate-400">·</span>
                <span className="hover:text-primary transition-colors cursor-pointer">Privacy</span>
                <span className="text-slate-400">·</span>
                <span className="hover:text-primary transition-colors cursor-pointer">Contact</span>
              </div>
            </div>
            
            <div className="text-center mt-8 pt-8 border-t border-slate-700">
              <p className="text-slate-400 mb-2">NIT Rourkela, India</p>
              <p className="text-slate-500">Copyright © 2025 NITR Market</p>
            </div>
          </div>

          {/* Mobile View */}
          <div className="md:hidden">
            <div className="text-center space-y-6">
              <div className="flex items-center justify-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">NM</span>
                </div>
                <span className="font-semibold">NITR Market</span>
              </div>
              
              <div className="flex items-center justify-center gap-4 text-sm">
                <Link to="/about" className="hover:text-primary transition-colors">About</Link>
                <span className="text-slate-400">|</span>
                <span className="hover:text-primary transition-colors cursor-pointer">Contact</span>
                <span className="text-slate-400">|</span>
                <span className="hover:text-primary transition-colors cursor-pointer">Terms</span>
              </div>
              
              <div className="text-slate-500 text-sm">
                <p>Copyright © 2025 NITR Market</p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
