import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Star, Loader2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { ProductCard } from '@/app/components/ProductCard';
import { useProducts } from '@/hooks/useProducts';
import { supabase } from '@/lib/supabase';
import { mockTestimonials } from '@/data/mockData';
import type { Product } from '@/types';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import { toast } from 'sonner';

interface HomePageProps {
  onNavigate: (page: string) => void;
  onProductClick: (product: Product) => void;
}

export function HomePage({ onNavigate, onProductClick }: HomePageProps) {
  const { products, loading } = useProducts();
  const [testimonials, setTestimonials] = useState(mockTestimonials);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const featuredProducts = products.filter((p) => p.featured).slice(0, 3);
  const bestsellerProducts = products.filter((p) => p.bestseller).slice(0, 4);

  useEffect(() => {
    supabase.from('testimonials').select('*').eq('is_published', true).then(({ data }) => {
      if (data && data.length > 0) {
        setTestimonials(data.map((t) => ({ id: t.id, name: t.name, role: t.role, content: t.content })));
      }
    });
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribing(true);
    try {
      await supabase.from('newsletter_subscribers').insert({ email });
      toast.success('You\'re subscribed! Welcome to HSP.');
      setEmail('');
    } catch {
      toast.error('Already subscribed or invalid email.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden bg-[#1C1C1E]">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1609829962897-74e376b71572?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
        />
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}
            className="font-['Playfair_Display'] text-5xl md:text-7xl text-white mb-6 leading-tight">
            Timeless Photography<br />For Modern Spaces
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
            className="font-['Inter'] text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Curated fine art prints, professional presets, and photography services for creators and visionaries.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => onNavigate('shop')} size="lg" className="bg-[#C9A45C] hover:bg-[#B89350] text-white font-['Inter'] px-8">
              Shop Prints <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button onClick={() => onNavigate('services')} size="lg" className="bg-white/10 hover:bg-white/20 text-white border border-white/30 font-['Inter'] px-8 backdrop-blur-sm">
              Book a Session
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#1C1C1E] mb-4">Featured Collections</h2>
          <p className="font-['Inter'] text-[#8E8E93] max-w-2xl mx-auto">Hand-picked selections from our finest photographers</p>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[...Array(3)].map((_, i) => <div key={i} className="animate-pulse"><div className="aspect-[4/5] bg-[#F5F5F5] rounded mb-4" /><div className="h-4 bg-[#F5F5F5] rounded w-3/4 mb-2" /><div className="h-3 bg-[#F5F5F5] rounded w-1/2" /></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} onClick={onProductClick} />
            ))}
          </div>
        )}
        <div className="text-center mt-12">
          <Button onClick={() => onNavigate('shop')} variant="outline" className="font-['Inter'] px-8">View All Collections</Button>
        </div>
      </section>

      {/* Bestsellers */}
      <section className="bg-[#FAFAF9] py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#1C1C1E] mb-4">Bestsellers</h2>
            <p className="font-['Inter'] text-[#8E8E93] max-w-2xl mx-auto">Our most loved pieces, chosen by creatives worldwide</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {bestsellerProducts.map((product) => (
              <ProductCard key={product.id} product={product} onClick={onProductClick} />
            ))}
          </div>
        </div>
      </section>

      {/* Meet the Artist */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="aspect-[4/5] bg-[#F5F5F5] overflow-hidden">
            <ImageWithFallback
              src="https://images.unsplash.com/photo-1618661148759-0d481c0c2116?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
              alt="Photographer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#1C1C1E] mb-6">Meet the Artist</h2>
            <p className="font-['Inter'] text-[#8E8E93] leading-relaxed mb-6">
              Sarah Chen is a fine art photographer specializing in minimalist landscapes and editorial portraiture.
              With over a decade of experience, her work has been featured in galleries worldwide and graces the walls
              of leading creative agencies.
            </p>
            <p className="font-['Inter'] text-[#8E8E93] leading-relaxed mb-8 italic">
              "I believe in the power of simplicity. Each photograph is an invitation to pause, breathe, and find beauty in the essential."
            </p>
            <Button onClick={() => onNavigate('about')} className="bg-[#1C1C1E] hover:bg-[#2C2C2E] text-white font-['Inter']">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#1C1C1E] text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl mb-4">What Our Clients Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-white/5 backdrop-blur-sm p-8 rounded-lg border border-white/10">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-[#C9A45C] text-[#C9A45C]" />)}
                </div>
                <p className="font-['Inter'] text-white/90 leading-relaxed mb-6">"{testimonial.content}"</p>
                <div>
                  <p className="font-['Inter'] font-medium text-white">{testimonial.name}</p>
                  <p className="font-['Inter'] text-sm text-white/60">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h2 className="font-['Playfair_Display'] text-4xl md:text-5xl text-[#1C1C1E] mb-4">Stay Inspired</h2>
        <p className="font-['Inter'] text-[#8E8E93] mb-8">
          Subscribe for new releases, exclusive offers, and photography tips.
        </p>
        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="flex-1 px-4 py-3 border border-[#8E8E93]/30 rounded font-['Inter'] text-sm focus:outline-none focus:border-[#C9A45C]"
          />
          <Button type="submit" disabled={subscribing} className="bg-[#C9A45C] hover:bg-[#B89350] text-white font-['Inter'] px-8">
            {subscribing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Subscribe'}
          </Button>
        </form>
      </section>
    </div>
  );
}
