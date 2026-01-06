import { Users, Target, History } from 'lucide-react';
import kbb from '../Assets/Images/kbb.jpg';
import pbb from '../Assets/Images/pbb1.jpg';
import Sachin from '../Assets/Images/sachin.png';
import { Typography, MissionCard, MemberCard } from '../components/global';




export default function About() {

  const teamMembers = [
    {
      name: "Prof. Komal Badgujar",
      role: "Lead Mathematics Instructor",
      image: kbb,
      description: "NET, SET, GATE qualified in Mathematics with 5+ years of teaching experience"
    },
    {
      name: "Prof. Pritee Badgujar",
      role: "Content Director",
      image: pbb,
      description: "Specializes in making complex topics accessible to all"
    },
    {
      name: "Dr. Sachin",
      role: "Educational Coordinator",
      image: Sachin,
      description: "Expert in curriculum development and student engagement"
    }
  ];

  return (
    <div className="py-16">
      <div className="container-custom">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <Typography 
            variant="h1" 
            size="4xl" 
            alignment="center" 
            className="mb-4"
          >
            Chalk and Duster
          </Typography>
          <Typography 
            variant="p" 
            size="xl" 
            color="text-secondary"
            alignment="center"
            className="max-w-3xl mx-auto"
          >
            We're passionate about making mathematics accessible, understandable, and enjoyable for students worldwide.
          </Typography>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <MissionCard
            icon={<Target className="h-8 w-8" />}
            title="Our Mission"
            description="To break down complex mathematical concepts into digestible, engaging content that empowers students to excel."
            delay="0s"
          />

          <MissionCard
            icon={<Users className="h-8 w-8" />}
            title="Our Community"
            description="Join thousands of students who have transformed their understanding of mathematics through our platform."
            delay="0.1s"
          />

          <MissionCard
            icon={<History className="h-8 w-8" />}
            title="Our Journey"
            description="Started in 2023, we've helped countless students overcome their math challenges and achieve academic success."
            delay="0.2s"
          />
        </div>

        {/* Team Section */}
        <div className="bg-surface border border-border rounded-2xl p-8 mb-16">
          <Typography 
            variant="h2" 
            size="3xl" 
            alignment="center"
            className="mb-8"
          >
            Meet Our Team
          </Typography>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {teamMembers.map((member, index) => (
              <MemberCard
                key={index}
                image={member.image}
                name={member.name}
                role={member.role}
                description={member.description}
                delay={`${index * 0.1}s`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}