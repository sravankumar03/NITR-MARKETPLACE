
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { Mail, MessageCircle } from 'lucide-react';

const Help = () => {
  const { toast } = useToast();
  const [contactForm, setContactForm] = useState({
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!contactForm.subject.trim() || !contactForm.message.trim()) {
      toast({
        title: "Please fill in all fields",
        description: "Both subject and message are required.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      toast({
        title: "Message sent!",
        description: "We'll get back to you within 24 hours.",
      });
      setContactForm({ subject: '', message: '' });
      setIsSubmitting(false);
    }, 1000);
  };

  const faqItems = [
    {
      question: "How do I list an item?",
      answer: "To list an item, click the 'Sell an Item' button from your dashboard or navigation menu. Fill in the product details, upload photos, set your price, and choose a pickup location. Your listing will be live immediately after submission."
    },
    {
      question: "How do I save products for later?",
      answer: "You can save items to your watchlist by clicking the heart icon on any product card. Access your saved items anytime from the 'Saved Items' tab in your Dashboard."
    },
    {
      question: "How do I change my password or email?",
      answer: "Go to your Profile section from the My Account menu. You can update your email address directly. For password changes, use the 'Forgot Password' option on the login page."
    },
    {
      question: "How do I contact a seller?",
      answer: "Click on any product to view its details, then use the 'Message Seller' button to start a conversation. You can also find all your conversations in the Messages section."
    },
    {
      question: "What payment methods are accepted?",
      answer: "NITR Market facilitates connections between buyers and sellers. Payment arrangements are made directly between users. We recommend cash payments for pickup transactions or secure digital payment methods."
    },
    {
      question: "How do I delete my listing?",
      answer: "Go to your Dashboard and find the listing you want to remove. Click the delete (trash) icon and confirm your action. Deleted listings cannot be recovered."
    },
    {
      question: "Can I edit my listing after posting?",
      answer: "Yes! Go to your Dashboard, find your listing, and click the 'Edit' button. You can update all details including price, description, and photos."
    },
    {
      question: "How do I report inappropriate content?",
      answer: "If you encounter inappropriate listings or behavior, please contact us using the form below. Include details about the issue and we'll investigate promptly."
    }
  ];

  return (
    <div className="animate-slide-up max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
          ❓ Help & Support
        </h1>
        <p className="text-lg text-slate-600">
          Find quick answers to common questions here.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* FAQ Section */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Frequently Asked Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-slate-600">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>

        {/* Contact Form */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Still need help?</CardTitle>
              <p className="text-sm text-slate-600">
                Can't find what you're looking for? Send us a message and we'll get back to you soon.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm(prev => ({ ...prev, subject: e.target.value }))}
                    placeholder="What can we help you with?"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={contactForm.message}
                    onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Describe your issue or question in detail..."
                    rows={5}
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? "Sending..." : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Send Message
                    </>
                  )}
                </Button>
              </form>

              <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center mb-2">
                  <MessageCircle className="h-4 w-4 mr-2 text-primary" />
                  <span className="font-medium text-sm">Need immediate help?</span>
                </div>
                <p className="text-sm text-slate-600">
                  For urgent issues, you can also reach out through our Messages system or contact support directly.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Help;
