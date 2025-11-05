
import React from 'react';

interface ExploreHeaderProps {
  productCount: number;
}

const ExploreHeader: React.FC<ExploreHeaderProps> = ({ productCount }) => {
  return (
    <div className="text-center space-y-2">
      <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
        Explore Marketplace
      </h1>
      <p className="text-lg text-slate-600 max-w-2xl mx-auto">
        Discover amazing deals from your fellow NITRians • {productCount} items available
      </p>
    </div>
  );
};

export default ExploreHeader;
