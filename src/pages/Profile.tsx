
import React from 'react';

const Profile = () => {
  return (
    <div className="animate-slide-up">
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
        My Profile
      </h1>
      <p className="text-lg text-slate-600 mb-8 max-w-2xl">
        Update your profile information, manage contact preferences, and view your transaction history. Control how other students can reach you.
      </p>
      
      <div className="placeholder-content">
        <span>Profile settings and information will appear here</span>
      </div>
    </div>
  );
};

export default Profile;
