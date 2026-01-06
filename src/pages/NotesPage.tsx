import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import topicDetails from "../data/topicDetails";
import UniversalCard from "../components/UniversalCard";

const categories = [
  "All",
  ...Array.from(new Set(Object.values(topicDetails).map((t) => t.category)))
];

export default function NotesPage() {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");

  return (
    <div className="py-16">
      <div className="container-custom">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold mb-4 text-text">Notes</h1>
          <p className="text-xl text-text-secondary max-w-3xl mx-auto">
            Comprehensive study materials organized by topic. Select a category to get started.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 mb-12 justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-6 py-2 rounded-full border transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-white border-primary"
                  : "bg-surface text-text hover:bg-surface/80 border-border"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(topicDetails)
            .filter(([, t]) => selectedCategory === "All" || t.category === selectedCategory)
            .map(([key, t]) => {
              const Icon = t.icon;
              
              // Convert to UniversalCard notes data format
              const notesCardData = {
                type: 'notes' as const,
                title: t.title,
                description: t.description,
                icon: <Icon className="h-6 w-6 text-primary" />,
                onStartLearning: () => navigate(`/notes/${key}`)
              };

              return (
                <UniversalCard 
                  key={key}
                  data={notesCardData}
                  variant="default"
                  hover={true}
                />
              );
            })}
        </div>
      </div>
    </div>
  );
}
