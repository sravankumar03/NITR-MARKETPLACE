
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Account = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="animate-slide-up text-center py-20">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Please Login</h1>
        <p className="text-lg text-slate-600 mb-8">You need to be logged in to access your account.</p>
        <Button onClick={() => navigate('/login')} size="lg">
          Login to Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
        My Account
      </h1>
      <p className="text-lg text-slate-600 mb-8 max-w-2xl">
        Manage your account settings, view your listings, and access help resources.
      </p>
      
      <div className="placeholder-content">
        <span>Please use the navigation menu to access different account sections</span>
      </div>
    </div>
  );
};

export default Account;
