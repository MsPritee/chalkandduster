import { Play } from 'lucide-react';
import { 
  HeroContainer, 
  HeroContent, 
  HeroVisual, 
  AnimatedGradient, 
  CTAButtons, 
  Typography 
} from './global';

export default function Hero() {
  const ctaButtons = [
    {
      text: 'Watch Latest Videos',
      variant: 'primary' as const,
      icon: Play,
      iconPosition: 'left' as const,
      href: '#latest-videos'
    },
    {
      text: 'Browse Notes',
      variant: 'secondary' as const,
      href: '/notes'
    }
  ];

  return (
    <HeroContainer variant="contained" background="solid" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <AnimatedGradient 
          variant="flowing" 
          colors={['from-surface', 'via-surface/90', 'to-background']}
          speed="slow"
        />
      </div>

      <div className="container-custom py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden items-center">
          <HeroContent 
            alignment="center" 
            maxWidth="full" 
            animated={false}
            className="text-center lg:text-left px-4"
          >
            <Typography 
              variant="h1" 
              className="font-bold tracking-tight mb-4 sm:mb-6 text-center"
              animated={false}
            >
              Learn Mathematics<br />
              <span className="text-primary">Chalk and Duster</span>
            </Typography>
            
            <Typography 
              variant="p" 
              color="text-secondary"
              className="mb-6 sm:mb-8 text-justify"
              animated={false}
            >
              Join our community of learners and master mathematics through engaging video lessons, comprehensive notes, and interactive practice sessions.
            </Typography>
            
            <CTAButtons 
              buttons={ctaButtons}
              layout="stacked"
              spacing="sm"
              animated={false}
              className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center lg:justify-start"
            />
          </HeroContent>
          
          <HeroVisual 
            position="right" 
            animated={false}
            absolute={false}
            className="relative order-first lg:order-last mb-8 lg:mb-0"
          >
            <div className="relative w-full rounded-xl overflow-hidden shadow-theme-xl border border-border">
              <div className="relative w-full pb-[56.25%]">
                <iframe
                  className="absolute top-0 left-0 w-full h-full"
                  src="https://www.youtube.com/embed/FJTueT9uYmw"
                  title="Latest Videos"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          </HeroVisual>
        </div>
      </div>
    </HeroContainer>
  );
}