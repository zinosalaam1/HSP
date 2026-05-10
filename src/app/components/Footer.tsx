import { Instagram, Facebook, Twitter, Mail } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#1C1C1E] text-[#FAFAF9] mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <h3 className="font-['Playfair_Display'] text-3xl mb-4">HSP</h3>
            <p className="text-[#8E8E93] font-['Inter'] text-sm leading-relaxed">
              Premium photography for creatives, brands, and visionaries.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-['Inter'] font-medium mb-4">Shop</h4>
            <ul className="space-y-3">
              {['Prints', 'Presets', 'Services', 'Frames'].map((item) => (
                <li key={item}>
                  <button className="text-[#8E8E93] hover:text-[#FAFAF9] transition-colors font-['Inter'] text-sm">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-['Inter'] font-medium mb-4">Company</h4>
            <ul className="space-y-3">
              {['About', 'Contact', 'FAQ', 'Shipping'].map((item) => (
                <li key={item}>
                  <button className="text-[#8E8E93] hover:text-[#FAFAF9] transition-colors font-['Inter'] text-sm">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-['Inter'] font-medium mb-4">Stay Connected</h4>
            <p className="text-[#8E8E93] font-['Inter'] text-sm mb-4">
              Subscribe for new releases and exclusive content.
            </p>
            <div className="flex gap-3 mb-6">
              <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-[#FAFAF9]">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-[#FAFAF9]">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-[#FAFAF9]">
                <Twitter className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-[#8E8E93] hover:text-[#FAFAF9]">
                <Mail className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#8E8E93]/20 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#8E8E93] font-['Inter'] text-sm">
              © 2026 HSP Photography. All rights reserved.
            </p>
            <div className="flex gap-6">
              <button className="text-[#8E8E93] hover:text-[#FAFAF9] transition-colors font-['Inter'] text-sm">
                Privacy Policy
              </button>
              <button className="text-[#8E8E93] hover:text-[#FAFAF9] transition-colors font-['Inter'] text-sm">
                Terms of Service
              </button>
              {onNavigate && (
                <button 
                  onClick={() => onNavigate('admin')}
                  className="text-[#8E8E93] hover:text-[#FAFAF9] transition-colors font-['Inter'] text-sm"
                >
                  Admin
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}