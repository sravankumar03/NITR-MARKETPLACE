
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const About = () => {
  return (
    <div className="animate-slide-up max-w-4xl mx-auto">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
        About NITR Market
      </h1>
      
      <div className="prose prose-slate max-w-none mb-8">
        <p className="text-lg text-slate-600 mb-6">
          NITR Market is a student-to-student marketplace designed specifically for the NIT Rourkela community. 
          Built by students, for students, our platform makes it safe and easy to buy and sell items within your campus community.
        </p>
        
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-6 rounded-2xl shadow-soft">
            <h3 className="text-xl font-semibold mb-4">How It Works</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary text-sm font-medium">1</span>
                </div>
                <span className="text-slate-600">List your items with photos and descriptions</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary text-sm font-medium">2</span>
                </div>
                <span className="text-slate-600">Connect with interested buyers through our messaging system</span>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-primary text-sm font-medium">3</span>
                </div>
                <span className="text-slate-600">Meet safely on campus to complete the exchange</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-soft">
            <h3 className="text-xl font-semibold mb-4">Community Guidelines</h3>
            <ul className="space-y-2 text-slate-600">
              <li>• Be respectful and honest in all interactions</li>
              <li>• Meet in safe, public areas on campus</li>
              <li>• No prohibited or illegal items</li>
              <li>• Verify item condition before purchase</li>
              <li>• Report any suspicious activity</li>
            </ul>
          </div>
        </div>
      </div>
      
      <div className="placeholder-content mb-8">
        <span>FAQ section and support contact form will appear here</span>
      </div>
      
      <div className="text-center">
        <Button asChild size="lg">
          <Link to="/register">Join Our Community</Link>
        </Button>
      </div>
    </div>
  );
};

export default About;
