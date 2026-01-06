import React from "react";

interface MemberCardProps {
    image: string;
    name: string;
    role: string;
    description: string;
}

const MemberCard: React.FC<MemberCardProps> = ({ image, name, role, description }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl border border-gray-100">
      <div className="aspect-video bg-gray-100 overflow-hidden">
        <img src={image} alt={name} className="w-full h-full object-cover" />
      </div>
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{name}</h3>
        <p className="text-indigo-600 font-semibold mb-3">{role}</p>
        <p className="text-gray-600 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export default MemberCard;